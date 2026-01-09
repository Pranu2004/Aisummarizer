from rest_framework import serializers
from .models import Document
import json

class DocumentSerializer(serializers.ModelSerializer):
    key_points = serializers.SerializerMethodField()

    class Meta:
        model = Document
        fields = ['id', 'title', 'author', 'pdf_file', 'upload_date', 'summary', 'key_points', 'overview']

    def get_key_points(self, obj):
        if obj.key_points:
            try:
                return json.loads(obj.key_points)
            except (ValueError, TypeError):
                return []
        return []
