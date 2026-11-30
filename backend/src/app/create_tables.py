from app.database import Base, engine
from app.models.user import User

Base.metadata.create_all(bind=engine)

print("PrintCost database tables created successfully!")

