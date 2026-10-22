from app.core.database import Base, engine
import app.models.models as models

Base.metadata.create_all(bind=engine)

print("PrintCost app.core.database tables created successfully!")
