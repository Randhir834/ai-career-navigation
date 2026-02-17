import os
import google.generativeai as genai

_model = None


def get_gemini_model():
    global _model
    if _model is not None:
        return _model

    genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

    preferred = os.getenv("GEMINI_MODEL")
    if preferred:
        _model = genai.GenerativeModel(preferred)
        return _model

    models = list(genai.list_models())
    for m in models:
        supported = getattr(m, "supported_generation_methods", []) or []
        if "generateContent" in supported:
            _model = genai.GenerativeModel(m.name)
            return _model

    raise RuntimeError("No available Gemini models support generateContent")
