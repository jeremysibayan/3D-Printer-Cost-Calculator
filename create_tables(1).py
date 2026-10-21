from database import Base, engine
import models

Base.metadata.create_all(bind=engine)

print("PrintCost database tables created successfully!")
