import pytesseract
from PIL import Image, ImageOps, ImageEnhance


# Works on Render/Linux and also works if Tesseract is available in PATH.
# On Windows, if Tesseract is installed and added to PATH, this also works.
pytesseract.pytesseract.tesseract_cmd = "tesseract"


def extract_text(image_path):
    image = Image.open(image_path)

    # Enlarge the image
    image = image.resize(
        (image.width * 3, image.height * 3)
    )

    # Convert to grayscale
    image = image.convert("L")

    # Improve contrast
    image = ImageOps.autocontrast(image)

    # Extract text using two OCR modes
    text_psm_11 = pytesseract.image_to_string(
        image,
        config="--psm 11"
    )

    text_psm_6 = pytesseract.image_to_string(
        image,
        config="--psm 6"
    )

    return text_psm_11 + "\n" + text_psm_6


def extract_text_with_boxes(image_path):
    image = Image.open(image_path)

    # Enlarge the image
    image = image.resize(
        (image.width * 3, image.height * 3)
    )

    # Convert to grayscale
    image = image.convert("L")

    # Improve contrast
    image = ImageEnhance.Contrast(image).enhance(2.0)

    # Extract OCR data with bounding boxes
    data = pytesseract.image_to_data(
        image,
        config="--psm 6",
        output_type=pytesseract.Output.DICT
    )

    results = []

    for i in range(len(data["text"])):
        text = data["text"][i].strip()

        try:
            confidence = float(data["conf"][i])
        except (ValueError, TypeError):
            confidence = 0.0

        if text and confidence >= 45:
            results.append({
                "text": text,
                "confidence": confidence,
                "x": data["left"][i],
                "y": data["top"][i],
                "width": data["width"][i],
                "height": data["height"][i]
            })

    return results