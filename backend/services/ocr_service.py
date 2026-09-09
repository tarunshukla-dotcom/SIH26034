import pytesseract

pytesseract.pytesseract.tesseract_cmd = (
    r"C:\Program Files\Tesseract-OCR\tesseract.exe"
)
from PIL import Image, ImageOps


def extract_text(image_path):
    image = Image.open(image_path)

    # Enlarge the image
    image = image.resize(
        (image.width * 3, image.height * 3)
    )

    # Convert to grayscale
    image = image.convert("L")
    image = ImageOps.autocontrast(image)

    text = pytesseract.image_to_string(image, config="--psm 11") + "\n" + pytesseract.image_to_string(image, config="--psm 6")

    return text

def extract_text_with_boxes(image_path):
    image = Image.open(image_path)

    image = image.resize(
        (image.width * 3, image.height * 3)
    )

    image = image.convert("L")
    from PIL import ImageEnhance
    image = ImageEnhance.Contrast(image).enhance(2.0)

    data = pytesseract.image_to_data(
        image,
        config="--psm 6",
        output_type=pytesseract.Output.DICT
    )

    results = []

    for i in range(len(data["text"])):
        text = data["text"][i].strip()
        confidence = float(data["conf"][i])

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