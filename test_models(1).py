from database import Base
from backend.src.app.models import  Printer, User, Material, SavedConfiguration, Post, Job, CommissionRequest, PrintQueueItem

print("Models imported successfully!")

print("Tables found:")
print(list(Base.metadata.tables.keys()))

# Check that SQLAlchemy can configure the relationships
from sqlalchemy.orm import configure_mappers

configure_mappers()

print("Relationships configured successfully!")
