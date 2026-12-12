import json
import re
from pathlib import Path

import chromadb

from app.services.gemini import GeminiService


PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATASET_PATH = Path(__file__).with_name("ragas_dataset.json")
CHROMA_PATH = PROJECT_ROOT / "backend" / "data" / "chroma"


def load_pages() -> list[tuple[int, str]]:
    collection = chromadb.PersistentClient(path=str(CHROMA_PATH)).get_collection(
        "course_chunks"
    )
    result = collection.get(include=["documents", "metadatas"])
    pages: dict[int, list[str]] = {}

    for document, metadata in zip(
        result["documents"],
        result["metadatas"],
        strict=True,
    ):
        page_number = int(metadata["page_number"])
        pages.setdefault(page_number, []).append(document)

    return [
        (page_number, "\n".join(pages[page_number]))
        for page_number in sorted(pages)
    ]


def parse_json_array(text: str) -> list[dict[str, object]]:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.split("\n", 1)[1]
        cleaned = cleaned.rsplit("```", 1)[0]
    cleaned = re.sub(r'\\(?!["\\/bfnrtu])', r"\\\\", cleaned)
    value = json.loads(cleaned)
    if not isinstance(value, list):
        raise ValueError("Gemini response was not a JSON array.")
    return value


def generate_cases(
    gemini: GeminiService,
    pages: list[tuple[int, str]],
) -> list[dict[str, object]]:
    cases: list[dict[str, object]] = []
    page_groups = [pages[index : index + 4] for index in range(0, 40, 4)]

    for group_index, group in enumerate(page_groups, start=1):
        source = "\n\n".join(
            f"--- PAGE {page_number} ---\n{content}"
            for page_number, content in group
        )
        prompt = f"""Generate exactly 10 RAGAS evaluation cases from the source
below. Output only a valid JSON array.

Requirements:
- Use only facts explicitly stated in the source.
- Write all questions and answers in French.
- Every question must be unique and answerable from the source.
- Include a mix of definitions, comparisons, explanations, examples,
  procedures, and "why"/"how" questions.
- Each case must have exactly these fields:
  question, retrieved_contexts, generated_answer, reference_answer.
- retrieved_contexts must contain 1 or 2 source excerpts.
- generated_answer and reference_answer must be concise, grounded, and
  supported by retrieved_contexts.
- Do not include page numbers in questions or answers.
- Do not add Markdown fences or commentary.

SOURCE:
{source}
"""
        generated = parse_json_array(gemini.generate_text(prompt))
        if len(generated) != 10:
            raise ValueError(
                f"Group {group_index} generated {len(generated)} cases."
            )
        cases.extend(generated)

    return cases


def validate_cases(cases: list[dict[str, object]]) -> None:
    if len(cases) != 100:
        raise ValueError(f"Expected 100 cases, received {len(cases)}.")

    questions: set[str] = set()
    for index, case in enumerate(cases, start=1):
        required = {
            "question",
            "retrieved_contexts",
            "generated_answer",
            "reference_answer",
        }
        if set(case) != required:
            raise ValueError(f"Case {index} has invalid fields.")

        question = case["question"]
        contexts = case["retrieved_contexts"]
        answer = case["generated_answer"]
        reference = case["reference_answer"]
        if (
            not isinstance(question, str)
            or not isinstance(contexts, list)
            or not contexts
            or not all(isinstance(context, str) for context in contexts)
            or not isinstance(answer, str)
            or not isinstance(reference, str)
        ):
            raise ValueError(f"Case {index} has invalid types.")
        if question in questions:
            raise ValueError(f"Duplicate question at case {index}.")
        questions.add(question)


def main() -> None:
    pages = load_pages()
    if len(pages) < 40:
        raise ValueError(f"Expected at least 40 pages, received {len(pages)}.")

    cases = generate_cases(GeminiService(), pages)
    validate_cases(cases)
    payload = {
        "description": (
            "100 grounded RAGAS evaluation cases from the indexed LLM course."
        ),
        "cases": cases,
    }
    DATASET_PATH.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Generated {len(cases)} RAGAS cases: {DATASET_PATH}")


if __name__ == "__main__":
    main()
