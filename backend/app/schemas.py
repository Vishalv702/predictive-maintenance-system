from pydantic import BaseModel, Field

class MachineInput(BaseModel):
    machine_type: str = Field(pattern="^[LMH]$")
    air_temperature: float
    process_temperature: float
    rotational_speed: float = Field(gt=0)
    torque: float = Field(gt=0)
    tool_wear: float = Field(ge=0)

class PredictionResponse(BaseModel):
    prediction: str
    failure_probability: float
    threshold: float
    message: str
