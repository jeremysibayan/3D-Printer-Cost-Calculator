from sqlalchemy import  Column, Integer, String, Text


from app.database import Base


class User(Base):
	__tablename__ = "users"

	id = Column(Integer, primary_key=True, index=True, autoincrement=True)

	username = Column(String(50), unique=True, nullable=False, index=True)
	email = Column(String(255), unique=True, nullable=False, index=True)

	hashed_password = Column(String(255), nullable=False)

	role = Column(String(20), nullable=False, default="client")

	business_name = Column(String(150), nullable=True)
	biography = Column(Text, nullable=True)
