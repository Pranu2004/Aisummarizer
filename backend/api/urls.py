from django.urls import path
from .views import SummarizeView, DocumentListView

urlpatterns = [
    path('summarize/', SummarizeView.as_view(), name='summarize'),
    path('documents/', DocumentListView.as_view(), name='document-list'),
]
