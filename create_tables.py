from database import Base, engine
import backend.src.app.models.models as models

Base.metadata.create_all(bind=engine)

print("PrintCost database tables created successfully!")
