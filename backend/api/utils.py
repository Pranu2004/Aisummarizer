import PyPDF2
import re
from collections import Counter
import heapq

def extract_text_and_metadata(pdf_file):
    pdf_reader = PyPDF2.PdfReader(pdf_file)
    text = ""
    for page in pdf_reader.pages:
        content = page.extract_text()
        if content:
            text += content + "\n"
            
    # Attempt to extract metadata
    info = pdf_reader.metadata
    metadata = {
        "author": info.author if info and info.author else "Unknown Author",
        "title": info.title if info and info.title else "Unknown Title",
        "creation_date": info.creation_date_raw if info and hasattr(info, 'creation_date_raw') else "Unknown Date",
        "producer": info.producer if info and info.producer else "Unknown Producer"
    }
    
    # Try to find dates in text if unknown
    if metadata["creation_date"] == "Unknown Date":
        date_pattern = r'\b(19|20)\d{2}\b'
        dates = re.findall(date_pattern, text[:1000]) # Check first 1000 chars
        if dates:
            metadata["creation_date"] = dates[0]

    return text, metadata

def get_sentence_scores(text):
    text_clean = text.replace('\n', ' ')
    sentences = re.split(r'(?<!\w\.\w.)(?<![A-Z][a-z]\.)(?<=\.|\?)\s', text_clean)
    
    stop_words = set([
        'the', 'is', 'in', 'and', 'to', 'of', 'a', 'for', 'on', 'with', 'as', 'by', 'at', 'an', 'be', 'this', 'that', 'it', 'from', 'or', 'are', 'was', 'were', 'but', 'not', 'have', 'has', 'had', 'which', 'can', 'will', 'we', 'our'
    ])
    
    words = re.findall(r'\w+', text_clean.lower())
    words = [w for w in words if w not in stop_words and len(w) > 2]
    
    word_freq = Counter(words)
    max_freq = max(word_freq.values()) if word_freq else 1
    
    for word in word_freq:
        word_freq[word] /= max_freq
        
    sentence_scores = {}
    for sentence in sentences:
        for word in re.findall(r'\w+', sentence.lower()):
            if word in word_freq:
                if len(sentence.split(' ')) < 40 and len(sentence.split(' ')) > 5:
                    if sentence not in sentence_scores:
                        sentence_scores[sentence] = word_freq[word]
                    else:
                        sentence_scores[sentence] += word_freq[word]
    return sentence_scores, sentences

def simple_summarize(text, num_sentences=5):
    scores, queries = get_sentence_scores(text)
    summary_sentences = heapq.nlargest(num_sentences, scores, key=scores.get)
    return ' '.join(summary_sentences)

def simple_key_points(text, num_points=5):
    scores, queries = get_sentence_scores(text)
    # Get top 10 sentences and pick those that look like key points (e.g. start with specific words or are short/punchy)
    top_sentences = heapq.nlargest(num_points * 2, scores, key=scores.get)
    # Just return top N for now
    return top_sentences[:num_points]

def simple_overview(text):
    # Overview is just the beginning of the text roughly? Or the most important sentence?
    # Let's take the first 300 characters or the first paragraph
    paragraphs = text.split('\n\n')
    for p in paragraphs:
        if len(p) > 100:
            return p[:500] + "..."
    return text[:300] + "..."
