<<<<<<< HEAD
from pydantic import BaseModel


class Token(BaseModel):
	access_token: str
	token_type: str = "bearer"
	role: str
=======
from typing import Literal

from pydantic import BaseModel

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: Literal["client", "vendor"]
>>>>>>> 817c57077891c8cf4ac656ff7e0c1200b6937ed6
