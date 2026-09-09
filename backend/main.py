from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from services.image_service import open_image
from services.ocr_service import extract_text, extract_text_with_boxes
from services.gemini_service import analyze_product
from services.compliance_service import (
    check_mrp,
    extract_mrp,
    extract_manufacturer_address,
    check_manufacturer_pin,
    check_net_quantity,
    extract_net_quantity,
    check_tax_declaration,
    extract_tax_declaration,
    check_manufacturing_date,
    extract_manufacturing_date,
    check_consumer_care,
    extract_consumer_care,
    check_country_of_origin,
    extract_country_of_origin,
    calculate_overall_compliance,
    check_other_declarations,
    extract_other_declarations
)


app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "https://sih26034-frontend.onrender.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "SIH26034 Backend is running"}


@app.post("/api/scan")
async def scan(image: UploadFile = File(...)):
    image_path = f"temp_{image.filename}"

    contents = await image.read()

    with open(image_path, "wb") as file:
        file.write(contents)
    
    processed_image = open_image(image_path)
    ocr_text = extract_text(image_path)
    ocr_boxes = extract_text_with_boxes(image_path)
    gemini_result = analyze_product(image_path, ocr_text)
    mrp = extract_mrp(gemini_result)
    mrp_result = check_mrp(mrp)
    manufacturer_address = extract_manufacturer_address(gemini_result)
    
    manufacturer_result = check_manufacturer_pin(manufacturer_address)
    net_quantity = extract_net_quantity(gemini_result)
    net_quantity_result = check_net_quantity(net_quantity)
    tax_declaration = extract_tax_declaration(gemini_result)
    tax_declaration_result = check_tax_declaration(tax_declaration)
    manufacturing_date = extract_manufacturing_date(gemini_result)
    manufacturing_date_result = check_manufacturing_date(manufacturing_date)
    consumer_care = extract_consumer_care(gemini_result)
    consumer_care_result = check_consumer_care(consumer_care)
    country_of_origin = extract_country_of_origin(gemini_result)
    country_of_origin_result = check_country_of_origin(country_of_origin)
    other_declarations = extract_other_declarations(gemini_result)
    other_declarations_result = check_other_declarations(other_declarations)
    all_results = [

        mrp_result,
        manufacturer_result,
        net_quantity_result,
        tax_declaration_result,
        manufacturing_date_result,
        consumer_care_result,
        country_of_origin_result,
        other_declarations_result
    ]
    overall_result = calculate_overall_compliance(all_results)

    print("GEMINI RESULT:")
    print(gemini_result)

    return {
    "message": "Image received",
    "filename": image.filename,
    "ocr_text": ocr_text,
    "ocr_boxes": ocr_boxes,
    "gemini_result": gemini_result,
    "mrp_result": mrp_result,
    "manufacturer_result": manufacturer_result,
    "net_quantity_result": net_quantity_result,
    "tax_declaration_result": tax_declaration_result,
    "manufacturing_date_result": manufacturing_date_result,
    "consumer_care_result": consumer_care_result,
    "country_of_origin_result": country_of_origin_result,
    "other_declarations_result": other_declarations_result,
    "overall_result": overall_result
}