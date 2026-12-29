export const glossary = [
  ['Academic integrity', 'Doing your own work and following the rules for each assignment. A teacher might allow AI for practice questions but require you to write the essay yourself.', 'ethics'],
  ['Artificial intelligence (AI)', 'Computer systems that perform tasks such as recognizing speech, predicting a category or generating text. Automatic captions are one example.', 'foundations'],
  ['Attribution', 'Giving credit for work you used. Cite the original article for a fact and explain any AI help separately as your teacher requires.', 'ethics'],
  ['Bias', 'A pattern that skews results. A survey of students at soccer practice may overestimate how often the whole school plays sports.', 'ethics'],
  ['Classification', 'Predicting which category an example belongs to. The paper airplane classifier chooses between glider and dart.', 'foundations'],
  ['Context', 'Information that helps a model interpret a request. Mentioning biology tells it that “cell” probably refers to a living structure.', 'tools'],
  ['Evidence', 'Information you can use to test a claim. A library log records how many visits took place. It may leave the reasons for those visits unknown.', 'ethics'],
  ['Feature', 'An input a model uses to make a prediction. The two features in the airplane lab are wingspan and body length.', 'foundations'],
  ['Generation', 'Creating new content from patterns a model has learned. A generative AI tool might write three practice questions about light and plants.', 'foundations'],
  ['Hallucination', 'An AI response that presents invented or incorrect details as facts. A realistic article title with a made-up author is one example.', 'tools'],
  ['Iteration', 'Revising a request after reviewing the result. If a hint gives away the answer, try asking for just the first step.', 'tools'],
  ['Label', 'The answer attached to a training example. In the airplane data, a plane with a 12 cm wingspan and a 19 cm body has the label “Glider.”', 'foundations'],
  ['Language model', 'A model that estimates how likely different pieces of text are in context. After “The plane took,” it might predict “off.”', 'foundations'],
  ['Machine learning', 'A way to use examples to teach software a task. A spam filter can learn from messages people have marked as spam.', 'foundations'],
  ['Model', 'A system that uses what it learned from data to make predictions or create content. A model might estimate a flight time from past flights.', 'foundations'],
  ['Nearest neighbor', 'The most similar known example under a chosen measure of distance. In the lab, it’s the plane closest to yours on the plot.', 'foundations'],
  ['Privacy', 'Control over who sees and uses personal information. Leave classmates’ names and grades out of a study prompt.', 'ethics'],
  ['Prompt', 'The request you give an AI tool. Try “Quiz me on photosynthesis one question at a time. Wait for my answer before giving feedback.”', 'tools'],
  ['Token', 'A piece of text a language model processes. A token can be a whole word, part of a word or a punctuation mark.', 'foundations'],
  ['Training data', 'Examples a model learns from. The airplane lab uses measurements and labels from 12 fictional planes.', 'foundations']
]

export const sources = [
  ['Google for Developers', 'What is Machine Learning?', 'https://developers.google.com/machine-learning/intro-to-ml/what-is-ml', 'How models learn from labeled examples, predict categories and generate content.'],
  ['scikit-learn', 'Nearest Neighbors', 'https://scikit-learn.org/stable/modules/neighbors.html', 'How the closest examples vote on a label in the paper airplane lab.'],
  ['Google for Developers', 'Introduction to Large Language Models', 'https://developers.google.com/machine-learning/crash-course/llm', 'How language models use context to estimate token probabilities.'],
  ['Google for Developers', 'LLMs: What’s a large language model?', 'https://developers.google.com/machine-learning/crash-course/llm/transformers', 'How models generate text and why fluent answers can contain errors.'],
  ['OpenAI', 'Prompt engineering best practices for ChatGPT', 'https://help.openai.com/en/articles/10032626-prompt-engineering-best-practices-for-chatgpt', 'How to give a clear task, add context and revise a study prompt.'],
  ['Google for Developers', 'Fairness: Types of bias', 'https://developers.google.com/machine-learning/crash-course/fairness/types-of-bias', 'How missing groups and misplaced trust in automated answers can skew decisions.'],
  ['Penn State Schreyer Institute for Teaching Excellence', 'For Students: Considerations for Using Generative AI for Learning', 'https://www.schreyerinstitute.psu.edu/pdf/For_Students-_Considerations_for_Using_Generative_AI_for_Learning.pdf', 'B. Brunow and Logan Harvey’s 2025 guide to checking evidence, assignment rules and AI disclosure.'],
  ['NSW Department of Education', 'Helping parents and carers understand AI in education', 'https://education.nsw.gov.au/schooling/parents-and-carers/artificial-intelligence/helping-parents-and-carers-understand-ai-in-education', 'How students can protect personal details and check responses for fairness and accuracy.']
]
