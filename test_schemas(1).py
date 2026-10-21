from backend.src.app.models import  Printer, User, Material, SavedConfiguration, Post, Job, CommissionRequest, PrintQueueItem
from backend.src.app.schemas import UserCreate

print("Models imported successfully!")
print("Pydantic schemas imported successfully!")

user = UserCreate(
	username="testuser",
	email="test@example.com",
	password="password123",
	role="client"
)

print(user)
print("Schema validation successful!")
