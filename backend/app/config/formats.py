FORMATS = {
    "instagram_square":   {"label": "Instagram Carré",    "w": 1080, "h": 1080},
    "instagram_portrait": {"label": "Instagram Portrait", "w": 1080, "h": 1350},
    "instagram_story":    {"label": "Instagram Story",    "w": 1080, "h": 1920},
    "facebook_post":      {"label": "Facebook Post",      "w": 1200, "h": 630},
    "facebook_story":     {"label": "Facebook Story",     "w": 1080, "h": 1920},
    "twitter_post":       {"label": "Twitter/X Post",     "w": 1600, "h": 900},
    "linkedin_post":      {"label": "LinkedIn Post",      "w": 1200, "h": 627},
    "linkedin_portrait":  {"label": "LinkedIn Portrait",  "w": 1080, "h": 1350},
    "youtube_thumbnail":  {"label": "YouTube Thumbnail",  "w": 1280, "h": 720},
    "youtube_banner":     {"label": "YouTube Banner",     "w": 2560, "h": 1440},
    "tiktok_cover":       {"label": "TikTok Cover",       "w": 1080, "h": 1920},
    "flyer_a4_portrait":  {"label": "Flyer A4 Portrait",  "w": 2480, "h": 3508},
    "flyer_a4_landscape": {"label": "Flyer A4 Paysage",   "w": 3508, "h": 2480},
    "flyer_square":       {"label": "Flyer Carré",        "w": 2000, "h": 2000},
    "custom":             {"label": "Personnalisé",        "w": None, "h": None},
}

def get_dimensions(format_key: str,
                   custom_w: int = None,
                   custom_h: int = None) -> tuple:
    if format_key == "custom":
        return (custom_w or 1080, custom_h or 1080)
    fmt = FORMATS.get(format_key, FORMATS["instagram_square"])
    return (fmt["w"], fmt["h"])
