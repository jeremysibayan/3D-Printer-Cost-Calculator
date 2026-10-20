import models
import schemas

print("Models imported successfully!")
print("Pydantic schemas imported successfully!")

user = schemas.UserCreate(
	username="testuser",
	email="test@example.com",
	password="password123",
	role="client"
)

print(user)
print("Schema validation successful!")
