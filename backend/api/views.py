from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework import status, generics
from django.http import JsonResponse
from .utils import extract_text_and_metadata, simple_summarize, simple_key_points, simple_overview
from .models import Document
from .serializers import DocumentSerializer
import json

def home(request):
    return JsonResponse({
        "message": "AI Summarizer Backend is Running", 
        "usage": "POST /api/summarize/ with 'file' field containing a PDF"
    })

class SummarizeView(APIView):
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request, *args, **kwargs):
        file_obj = request.data.get('file')
        
        if not file_obj:
            return Response({"error": "No file provided"}, status=status.HTTP_400_BAD_REQUEST)
        
        if not file_obj.name.endswith('.pdf'):
             return Response({"error": "File must be a PDF"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            # Extract and Summarize
            text, metadata = extract_text_and_metadata(file_obj)
            if not text.strip():
                 return Response({"error": "Could not extract text from PDF"}, status=status.HTTP_400_BAD_REQUEST)
            
            summary = simple_summarize(text)
            key_points = simple_key_points(text)
            overview = simple_overview(text)
            
            # Save to Database
            document = Document.objects.create(
                title=metadata.get('title', file_obj.name),
                author=metadata.get('author'),
                pdf_file=file_obj,
                summary=summary,
                key_points=json.dumps(key_points),
                overview=overview
            )
            
            serializer = DocumentSerializer(document)
            
            return Response(serializer.data, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class DocumentListView(generics.ListAPIView):
    queryset = Document.objects.all().order_by('-upload_date')
    serializer_class = DocumentSerializer
