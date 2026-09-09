from PIL import Image


def open_image(image_path):
    image = Image.open(image_path)
    return image


