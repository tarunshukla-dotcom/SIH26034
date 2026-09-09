import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)


def analyze_product(image_path, ocr_text):
    with open(image_path, "rb") as image_file:
        image_data = image_file.read()

    prompt = f"""
Analyze this packaged product for Legal Metrology compliance.

OCR text extracted from the image:
{ocr_text}

Extract only information that is visibly present in the image.

Pay special attention to locating the MRP / Maximum Retail Price declaration,
including text such as "MRP", "M.R.P.", "Maximum Retail Price", or "Rs."
followed by a price.

Do not infer or invent missing information.

If a field is not clearly visible, return null.

Return the following fields:

- product
- brand
- mrp
- net_quantity
- manufacturer
- manufacturer_address
- manufacturing_or_packing_date
- consumer_care
- country_of_origin
- tax_declaration
- other_declarations
"""

    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=[
                {
                    "parts": [
                        {
                            "text": prompt
                        },
                        {
                            "inline_data": {
                                "mime_type": "image/png",
                                "data": image_data,
                            }
                        },
                    ]
                }
            ],
        )

        return response.text

    except Exception as e:
        print("GEMINI ERROR:", e)

        return """
{
    "product": null,
    "brand": null,
    "mrp": null,
    "net_quantity": null,
    "manufacturer": null,
    "manufacturer_address": null,
    "manufacturing_or_packing_date": null,
    "consumer_care": null,
    "country_of_origin": null,
    "tax_declaration": null,
    "other_declarations": null
}
"""