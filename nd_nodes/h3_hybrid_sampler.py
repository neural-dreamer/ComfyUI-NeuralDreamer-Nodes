"""Hybrid Euler video and LCM audio sampler for MiniMax H3."""

from math import prod

import torch

from comfy import model_base, samplers
from comfy import model_sampling as sampling_config
from comfy.k_diffusion import sampling


SAMPLER_NAME = "nd_h3_euler_lcm"
SUPPORT_ERROR = "ND H3 Hybrid Sampler requires MiniMax H3 with native AV flow sampling (ModelSamplingAV)."


def supports_h3_av():
    return hasattr(model_base, "MiniMaxH3") and hasattr(sampling_config, "ModelSamplingAV")


@torch.no_grad()
def sample_h3_euler_lcm(model, x, sigmas, extra_args=None, callback=None, disable=None):
    extra_args = {} if extra_args is None else extra_args
    guider = model.inner_model
    h3 = guider.inner_model
    model_sampling = guider.model_patcher.get_model_object("model_sampling")
    if not isinstance(h3, model_base.MiniMaxH3) or not isinstance(model_sampling, sampling_config.ModelSamplingAV):
        raise ValueError(SUPPORT_ERROR)

    # ComfyUI packs the video followed by the audio along the last axis.
    shapes = getattr(h3, "latent_shapes", None)
    if not shapes or len(shapes) != 2 or len(shapes[0]) != 5 or len(shapes[1]) != 4:
        raise ValueError("ND H3 Hybrid Sampler requires a joint MiniMax H3 video/audio latent.")
    video_size = prod(shapes[0][1:])
    audio_size = prod(shapes[1][1:])
    if x.ndim != 3 or x.shape[1:] != (1, video_size + audio_size):
        raise ValueError("ND H3 Hybrid Sampler received an unexpected packed latent shape.")

    seed = extra_args.get("seed")
    # ComfyUI offsets the CPU seed by one. Wrap the maximum UI seed at 64 bits.
    if x.device.type == "cpu" and seed == 2**64 - 1:
        seed = -1
    audio_noise = sampling.default_noise_sampler(x[..., video_size:], seed=seed)
    sigma_batch = x.new_ones(x.shape[0])

    for step in sampling.trange(len(sigmas) - 1, disable=disable):
        sigma, next_sigma = sigmas[step], sigmas[step + 1]
        denoised = model(x, sigma * sigma_batch, **extra_args)
        if callback is not None:
            callback({"x": x, "i": step, "sigma": sigma, "sigma_hat": sigma, "denoised": denoised})

        video = x[..., :video_size]
        video_denoised = denoised[..., :video_size]
        video = video + sampling.to_d(video, sigma, video_denoised) * (next_sigma - sigma)

        # ModelSamplingAV carries the audio on the video sigma axis. The stock
        # LCM noise scaling applies directly in these sampler coordinates.
        audio = denoised[..., video_size:]
        if next_sigma > 0:
            audio = model_sampling.noise_scaling(next_sigma, audio_noise(sigma, next_sigma), audio)

        x = torch.cat((video, audio), dim=-1)

    return x


def register_sampler():
    if not supports_h3_av():
        return

    handler_name = f"sample_{SAMPLER_NAME}"
    # Keep an existing registration when the standalone pack loaded first.
    if not hasattr(sampling, handler_name):
        setattr(sampling, handler_name, sample_h3_euler_lcm)

    # Update the lists in place so selectors already holding them see the new name.
    for names in (samplers.KSAMPLER_NAMES, samplers.SAMPLER_NAMES, samplers.KSampler.SAMPLERS):
        if SAMPLER_NAME not in names:
            names.append(SAMPLER_NAME)


class NDH3HybridSampler:
    """Compatibility node for workflows made with the standalone sampler pack."""

    CATEGORY = "Neural Dreamer/Sampling"
    DESCRIPTION = "Uses Euler for video and LCM for audio with one MiniMax H3 prediction per step."
    FUNCTION = "get_sampler"
    RETURN_TYPES = ("SAMPLER",)

    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {}}

    def get_sampler(self):
        if not supports_h3_av():
            raise ValueError(SUPPORT_ERROR)
        return (samplers.KSAMPLER(sample_h3_euler_lcm),)


NODE_CLASS_MAPPINGS = {"NDH3HybridSampler": NDH3HybridSampler}
NODE_DISPLAY_NAME_MAPPINGS = {"NDH3HybridSampler": "ND H3 Hybrid Sampler (Euler Video / LCM Audio)"}

register_sampler()
