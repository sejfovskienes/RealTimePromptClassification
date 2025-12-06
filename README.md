# Real-Time Prompt Categorization API

Foobar is a Python library for dealing with word pluralization.

## Model fine tuning 
For the purpouse of this project i fine tuned bert-base-uncased model from [Huggingface.co](https://huggingface.co/)

## Dataset

For the fine tuning of the model i used a synthetic dataset generated using generative ai. it contains json objects in form of {"promp": user_prompt, "class": prompt_class}. The dataset contains about 100 examples per class approximately 1000 records.



## Architecture
The project is divided in 2 main folders frontend(contaning user interface project: React JS) and backend the RestAPI made with Python (FastAPI framework). Inside the backend folder we can find app and model_fine_tuning directories. The app directory contains the FastAPI server logic(including helper directories) and the model_fine_tuning directory contains the logic for the fine tuning of the model. I used yaml file to map all the llm settings and read them by the category.

## Project in action
Whenever the user starts with typing a prompt on 3000ms the value of the prompt field is sent to the rest API. After reaching the endpoint the prompt is sent to the service layer for further processing. In the service layer we open a session to the model hosted on ONNX runtime which processes the input and returns the results of the classification. After processing the output in desired form the data is returned to the ui and by conditional rendering the output is shown to the users.

## Results 
By customizing the logic in the service layer we can show multiple classes to the user that the prompt can be classified. The model is not the best performing one(training process was not made in details in the interest of time).
