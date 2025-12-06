import yaml
import torch 
import onnxruntime as ort
from statistics import mean
from functools import lru_cache
from transformers import AutoTokenizer

ID2CLASS = {
    0: "Coding",
    1: "Debugging",
    2: "Creative_Writing",
    3: "Factual_QA",
    4: "Summarization",
    5: "Translation",
    6: "Data_Analysis",
    7: "Planning_Itinerary",
    8: "Sensitive_Medical_Legal",
    9: "ChitChat",
}
CONFIG_PATH = r"C:\Users\User\dev\PromptCategorizationAPI\backend\categories_config.yaml"
THRESHOLD=0.1
PRIORITY = {"low": 1, "medium": 2, "high": 3}

@lru_cache(maxsize=1)
def get_category_config() -> dict:
    with open(CONFIG_PATH, "r", encoding="utf-8") as f:
        return yaml.safe_load(f)

def convert_id2class(class_id: int) -> str | None:
    return ID2CLASS.get(class_id)

def convert_and_sort_classes(probs) -> dict[str, any]:
    all_probabilities = {
            convert_id2class(i): float(p)
            for i, p in enumerate(probs[0]) if p >= THRESHOLD
        }
    print("Number of all classes:",len(all_probabilities))

    sorted_probabilities = dict(sorted(all_probabilities.items(), key=lambda item: item[1], reverse=True))
    print("Number of sorted classes :",len(sorted_probabilities))

    return sorted_probabilities

def map_to_settings(categories: list[str]) -> dict:   
    configs  = get_category_config()
    selected = [configs[c] for c in categories if c in configs]

    if not selected:
        return {}
    temperature = mean(cfg["temperature"] for cfg in selected)
    reasoning_effort = max(selected, key=lambda c:PRIORITY[c["reasoning_effort"]])["reasoning_effort"]
    verbosity = max(selected, key=lambda c: PRIORITY[c["verbosity"]])["verbosity"]
    web = any(cfg["web"] for cfg in selected)

    return {
        "temperature": round(temperature, 2),
        "reasoning_effort": reasoning_effort,
        "verbosity": verbosity,
        "web": web
    }

def make_predictions(prompt: str = "Write a short story about a robot learning emotions.") -> dict[str, any]:
    tokenizer = AutoTokenizer.from_pretrained("bert-base-uncased")
    session = ort.InferenceSession("C:/Users/User/dev/PromptCategorizationAPI/backend/model_fine_tuning/outputs/onnx_model/model.onnx")
    inputs = tokenizer(prompt, return_tensors="np", padding="max_length", truncation=True, max_length=128)

    outputs = session.run(
        None,
        {
            "input_ids": inputs["input_ids"],
            "attention_mask": inputs["attention_mask"]
        }
    )
    
    logits = outputs[0] 
    probs = torch.softmax(torch.tensor(logits), dim=-1)
    # predicted_class = torch.argmax(probs).item()

    cls_n_p = convert_and_sort_classes(probs)
    combined_settings = map_to_settings(list(cls_n_p.keys()))
    result = {
        "categories": cls_n_p,
        "settings": combined_settings
    }

    return result
    
