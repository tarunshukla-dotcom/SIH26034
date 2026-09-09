import re
import json


def parse_gemini_result(gemini_result):
    import json
    import re

    try:
        clean_result = gemini_result.strip()

        # Try JSON first
        if clean_result.startswith("```"):
            clean_result = clean_result.replace("```json", "")
            clean_result = clean_result.replace("```", "")
            clean_result = clean_result.strip()

        try:
            return json.loads(clean_result)
        except Exception:
            pass

        # Parse Gemini Markdown format
        data = {}
        current_key = None
        current_lines = []

        for line in clean_result.splitlines():
            # New top-level field
            match = re.match(
                r"^-\s*\*\*(\w+)\*\*\s*:\s*(.*)",
                line
            )

            if match:
                # Save previous field
                if current_key:
                    value = "\n".join(current_lines).strip()

                    if value.lower().startswith("null"):
                        data[current_key] = None
                    elif value:
                        data[current_key] = value
                    else:
                        data[current_key] = None

                current_key = match.group(1)
                first_value = match.group(2).strip()
                current_lines = [first_value] if first_value else []

            # Continuation / nested bullet
            elif current_key and line.strip():
                current_lines.append(line.strip().lstrip("-").strip())

        # Save final field
        if current_key:
            value = "\n".join(current_lines).strip()

            if value.lower().startswith("null"):
                data[current_key] = None
            elif value:
                data[current_key] = value
            else:
                data[current_key] = None

        return data

    except Exception:
        return {}

def check_mrp(mrp):
    if not mrp or mrp.strip().lower() == "not visible":
        return {
            "rule_id": "LM-001",
            "status": "REVIEW",
            "message": "MRP could not be determined from the image"
        }

    return {
        "rule_id": "LM-001",
        "status": "PASS",
        "message": "MRP is present"
    }
def extract_mrp(gemini_result):
    import json

    try:
        clean_result = gemini_result.strip()

        if clean_result.startswith("```"):
            clean_result = clean_result.replace("```json", "")
            clean_result = clean_result.replace("```", "")
            clean_result = clean_result.strip()

        data = json.loads(clean_result)
        mrp = data.get("mrp")

        if mrp:
            return str(mrp)

    except Exception:
        pass

    return None

def check_manufacturer_pin(manufacturer_address):
    if not manufacturer_address:
        return {
            "rule_id": "LM-004",
            "status": "REVIEW",
            "message": "Manufacturer address could not be determined from the image"
        }

    # A missing Indian-style PIN alone should not automatically mean FAIL.
    # Review is required when address completeness cannot be determined
    # confidently from the image.
    return {
        "rule_id": "LM-004",
        "status": "REVIEW",
        "message": "Manufacturer address is visible, but address compliance requires review"
    }

import json


def extract_manufacturer_address(gemini_result):
    # Try JSON format first
    try:
        clean_result = gemini_result.strip()

        if clean_result.startswith("```"):
            clean_result = clean_result.replace("```json", "")
            clean_result = clean_result.replace("```", "")
            clean_result = clean_result.strip()

        data = json.loads(clean_result)
        address = data.get("manufacturer_address")

        if isinstance(address, list):
            return " ".join(str(item) for item in address)

        if isinstance(address, dict):
            return " ".join(str(value) for value in address.values())

        if address:
            return str(address)

    except Exception:
        pass

    # Try Markdown format
    lines = gemini_result.splitlines()

    for i, line in enumerate(lines):
        if "manufacturer_address" in line.lower():
            parts = line.split(":", 1)

            if len(parts) == 2 and parts[1].strip():
                return parts[1].strip()

            if i + 1 < len(lines):
                return lines[i + 1].strip().lstrip("-").strip()

    return None

def check_net_quantity(net_quantity):
    if not net_quantity or str(net_quantity).strip().lower() in ["null", "not visible"]:
        return {
            "rule_id": "LM-002",
            "status": "REVIEW",
            "message": "Net quantity could not be determined from the image"
        }

    return {
        "rule_id": "LM-002",
        "status": "PASS",
        "message": "Net quantity is present"
    }

def extract_net_quantity(gemini_result):
    data = parse_gemini_result(gemini_result)

    net_quantity = data.get("net_quantity")

    if net_quantity:
        return str(net_quantity)

    return None

def check_tax_declaration(tax_declaration):
    if not tax_declaration or str(tax_declaration).strip().lower() in ["null", "not visible"]:
        return {
            "rule_id": "LM-003",
            "status": "REVIEW",
            "message": "Tax declaration could not be determined from the image"
        }

    return {
        "rule_id": "LM-003",
        "status": "PASS",
        "message": "Tax declaration is present"
    }
def extract_tax_declaration(gemini_result):
    data = parse_gemini_result(gemini_result)

    tax_declaration = data.get("tax_declaration")

    if tax_declaration:
        return str(tax_declaration)

    return None
def check_manufacturing_date(manufacturing_date):
    if not manufacturing_date or str(manufacturing_date).strip().lower() in ["null", "not visible"]:
        return {
            "rule_id": "LM-005",
            "status": "REVIEW",
            "message": "Manufacturing or packing date could not be determined from the image"
        }

    return {
        "rule_id": "LM-005",
        "status": "PASS",
        "message": "Manufacturing or packing date is present"
    }
def extract_manufacturing_date(gemini_result):
    data = parse_gemini_result(gemini_result)

    manufacturing_date = data.get("manufacturing_or_packing_date")

    if manufacturing_date:
        return str(manufacturing_date)

    return None

def check_consumer_care(consumer_care):
    if not consumer_care or str(consumer_care).strip().lower() in ["null", "not visible"]:
        return {
            "rule_id": "LM-006",
            "status": "REVIEW",
            "message": "Consumer care information could not be determined from the image"
        }

    return {
        "rule_id": "LM-006",
        "status": "PASS",
        "message": "Consumer care information is present"
    }
def extract_consumer_care(gemini_result):
    data = parse_gemini_result(gemini_result)

    consumer_care = data.get("consumer_care")

    if consumer_care:
        return str(consumer_care)

    return None
def check_country_of_origin(country_of_origin):
    if not country_of_origin or str(country_of_origin).strip().lower() in ["null", "not visible"]:
        return {
            "rule_id": "LM-007",
            "status": "REVIEW",
            "message": "Country of origin could not be determined from the image"
        }

    return {
        "rule_id": "LM-007",
        "status": "PASS",
        "message": "Country of origin is present"
    }
def extract_country_of_origin(gemini_result):
    data = parse_gemini_result(gemini_result)

    country_of_origin = data.get("country_of_origin")

    if country_of_origin:
        return str(country_of_origin)

    return None

def calculate_overall_compliance(results):
    statuses = [result["status"] for result in results]

    if "FAIL" in statuses:
        overall_status = "FAIL"
    elif "REVIEW" in statuses:
        overall_status = "REVIEW"
    else:
        overall_status = "PASS"

    total_rules = len(statuses)
    passed_rules = statuses.count("PASS")

    score = int((passed_rules / total_rules) * 100 + 0.5) if total_rules else 0

    return {
        "status": overall_status,
        "score": score
    }

def check_other_declarations(other_declarations):
    if not other_declarations or str(other_declarations).strip().lower() in ["null", "not visible"]:
        return {
            "rule_id": "LM-008",
            "status": "REVIEW",
            "message": "Other required declarations could not be determined from the image"
        }

    return {
        "rule_id": "LM-008",
        "status": "PASS",
        "message": "Other declarations are present"
    }
def extract_other_declarations(gemini_result):
    data = parse_gemini_result(gemini_result)

    other_declarations = data.get("other_declarations")

    if other_declarations:
        return str(other_declarations)

    return None