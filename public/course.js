// Lesson positions are the permanent progress keys within each module.
export const modules = [
  {
    id: 'foundations',
    title: 'AI fundamentals',
    symbol: 'circuitry',
    badge: 'Pattern finder',
    tool: 'classifier',
    link: 'Test the plane classifier',
    summary: 'See how examples turn into predictions.',
    lessons: [
      {
        name: 'What makes a system learn?',
        intro: 'Imagine sorting photos from a school garden. You want separate albums for trees, flowers and insects. How would you teach a computer to do it?',
        sections: [
          ['Rules and examples', 'You could write a rule that files every mostly green photo under trees. But what about a green beetle? Machine learning takes a different approach. You provide examples, and a program uses them to build a model that recognizes patterns.'],
          ['The role of a label', 'A label is the answer attached to an example, such as “insect.” In supervised learning, the model uses those answers during training. Once trained, it can predict a category for a photo it has never seen. Choosing a category is called classification.'],
          ['Choose the kind of answer', 'Some tasks call for a number. Predicting how many days a plant will take to bloom is regression. Other times, nobody has labeled the photos. A technique called clustering can group similar images together, leaving you to work out what each group has in common.']
        ],
        example: 'Suppose every insect photo shows a green leaf. A model could learn to look for green backgrounds. Plan two test photos that would expose that shortcut. Try an insect on bark and an empty leaf.',
        questions: [
          {
            question: 'Which step is an example of supervised learning?',
            options: [
              'Sort photos by the month they were taken.',
              'Learn from photos marked tree, flower or insect.',
              'Move photos with “tree” in the filename to one album.'
            ],
            answer: 1,
            why: 'The marked photos pair each example with an answer. The other two methods follow fixed instructions.',
            hint: 'Look for examples that already have answers attached.'
          },
          {
            question: 'You record plant height each week. Which task calls for regression?',
            options: [
              'Predict the height in centimeters next week.',
              'Identify the species from a photo.',
              'Group plants with similar leaf shapes.'
            ],
            answer: 0,
            why: 'Height is a numerical measurement. Species names are categories, while grouping similar shapes can use clustering.',
            hint: 'Which answer could be 14.7?'
          },
          {
            question: 'A program groups unlabeled garden photos by color and texture. What do you know about those groups?',
            options: [
              'Each group represents a different species.',
              'Someone supplied a plant name for each group.',
              'Images within a group share visual features.'
            ],
            answer: 2,
            why: 'Clustering follows the features used to compare images. Unrelated species can share a color or texture.',
            hint: 'Think about what the program actually compared.'
          }
        ]
      },
      {
        name: 'Testing a prediction',
        intro: 'A paper airplane has a 12 cm wingspan and an 18 cm body. Is it a glider or a dart? A simple model can look for similar planes.',
        sections: [
          ['Measuring similarity', 'The wingspan and body length are features, or measurable inputs. In the AI Lab, each example is a dot on a graph. Nearby dots have similar measurements. A nearest-neighbor classifier asks those nearby examples to vote.'],
          ['Save examples for a fair test', 'A model that recognizes every plane it has already seen might still fail on a new one. Set aside labeled examples before training. Use these unseen examples to compare the predictions with the labels.'],
          ['Choose a model before the final test', 'Suppose you try one voter, three voters and five voters. Compare these choices on a separate validation set. Once you pick a setting, use the untouched test set for your final score. Repeatedly choosing settings to improve the test score gives you an advantage that disappears on fresh data.']
        ],
        example: 'Try a 12 cm wingspan and an 18 cm body in the lab. Switch from three voters to one. Explain why the prediction changes. A two-to-one vote describes these neighbors, so it cannot establish the true odds for every plane.',
        questions: [
          {
            question: 'Which test gives the best evidence that your model works on new planes?',
            options: [
              'Test on different planes with known labels that you held out.',
              'Ask the model to label its training set again.',
              'Remove every example it got wrong and score it again.'
            ],
            answer: 0,
            why: 'A held-out set tests whether the learned pattern transfers to examples the model hasn’t used.',
            hint: 'A fair test needs new examples and a way to check the answer.'
          },
          {
            question: 'The closest plane is a glider. The next two are darts. How does switching from one voter to three change the prediction?',
            options: [
              'It stays a glider because the nearest vote counts twice.',
              'It stays a glider because the first label sets the category.',
              'It changes from glider to dart.'
            ],
            answer: 2,
            why: 'Each neighbor gets one vote in this lab. With three voters, the two darts form the majority.',
            hint: 'Count each nearby plane once.'
          },
          {
            question: 'You want to choose the number of voters before reporting a final score. Which examples should you use to compare settings?',
            options: [
              'Only the examples the model already learned from.',
              'The validation set reserved for comparing choices.',
              'The final test set after each adjustment.'
            ],
            answer: 1,
            why: 'Validation lets you tune a choice while keeping an independent test for the end.',
            hint: 'Keep the final exam sealed while you practice.'
          }
        ]
      },
      {
        name: 'How text gets generated',
        intro: 'Finish the phrase “The school band played a…” You might guess “song,” “march” or “concert.” A language model faces a similar choice.',
        sections: [
          ['Text becomes tokens', 'A token can be a word, part of a word or a punctuation mark. During training, a language model learns patterns in how tokens appear together. To generate a reply, it estimates which tokens could come next, selects one and repeats the process with the longer text.'],
          ['Why a fluent answer can be wrong', 'The words in a made-up book title can fit together beautifully. That makes them plausible text. You still need a library catalog or another reliable source to establish that the book exists. A convincing invented detail is often called a hallucination.'],
          ['Why repeating a prompt can change the answer', 'Several tokens can fit the same sentence. A generator can sample from its predictions, giving more likely choices a better chance of being picked. Once it picks a different token, that token becomes part of the context. Two replies can start alike and end in different places.']
        ],
        example: 'Complete “I went to the bank to…” twice. Now add “after rowing across the lake” to the beginning. Which ending fits better? Explain how the added detail shifts the meaning of “bank.”',
        questions: [
          {
            question: 'A chatbot gives a very specific quotation and page number. What does this show?',
            options: [
              'It must have opened that edition of the book.',
              'The quotation is safe to cite because it has a page number.',
              'It can generate the form of a citation. I still need to check the book.'
            ],
            answer: 2,
            why: 'Generating a citation and checking a source are separate tasks. Open the right edition and read the passage.',
            hint: 'Think about the difference between plausible text and evidence.'
          },
          {
            question: 'A model splits “unfolded” into “un”, “fold” and “ed” in one example. What are these pieces?',
            options: [
              'Three tokens used to represent one word.',
              'Three labels for the topic of the sentence.',
              'Three different definitions of the word.'
            ],
            answer: 0,
            why: 'A token can be smaller than a word. Different models can split the same text in different ways.',
            hint: 'Look at what happened to the spelling of the word.'
          },
          {
            question: 'Two replies begin with “The band played a” and continue differently. What can explain the split?',
            options: [
              'Every new request automatically retrains the entire model.',
              'The generator sampled different likely continuations.',
              'One reply must have come from a live search.'
            ],
            answer: 1,
            why: 'A model can assign some probability to several possible next tokens. A different choice changes the context for all later tokens.',
            hint: 'Consider how a choice is made when several words fit.'
          }
        ]
      },
      {
        name: 'How neural networks learn',
        intro: 'Your school’s recycling club wants to sort photos of paper and cans. How could a program get from a grid of colored pixels to a prediction?',
        sections: [
          ['Pass signals through layers', 'A neural network takes numbers as inputs. For a photo, those numbers can describe pixel colors. Each unit, or node, combines inputs into a score. A weight controls how strongly each input affects that score. A unit can also add a fixed adjustment called a bias.'],
          ['Build a more complex pattern', 'An activation function changes how the score passes to the next layer. One common function, ReLU, replaces negative scores with zero and keeps positive ones. With steps like this, hidden layers between the input and output can combine simple clues into more complex patterns.'],
          ['Learn from the size of an error', 'During training, a loss function scores how far a prediction falls from the intended answer. Backpropagation works backward through the layers to calculate how changes in each weight would affect the loss. An optimizer uses those calculations to adjust the weights. The model then tries another batch of examples.']
        ],
        example: 'Try a simplified node. Give a curved edge a value of 1 and a shiny patch a value of 1. Multiply the first by 2 and the second by 3, then add them to get 5. What happens if the shiny patch disappears and its value becomes 0?',
        questions: [
          {
            question: 'In the example, which number is the weight for the shiny patch?',
            options: ['1, the value when the patch is present.', '5, the combined score.', '3, the multiplier for that input.'],
            answer: 2,
            why: 'The multiplier determines how much a change in the shiny patch affects the score.',
            hint: 'Find the number that multiplies the patch value.'
          },
          {
            question: 'A hidden unit sends a score of −2 through ReLU. What reaches the next layer?',
            options: ['−2', '0', '2'],
            answer: 1,
            why: 'ReLU keeps values above zero and replaces every negative value with zero.',
            hint: 'This function sets a lower limit on the output.'
          },
          {
            question: 'What does backpropagation calculate during training?',
            options: [
              'How the loss would change as each weight changes.',
              'Which pictures a person should label as cans.',
              'How many photos the final test should contain.'
            ],
            answer: 0,
            why: 'These calculations guide the optimizer as it adjusts the weights to reduce loss. People choose the labels and test design.',
            hint: 'Start with the error and work backward through the connections.'
          }
        ]
      },
      {
        name: 'Reading a confusion matrix',
        intro: 'Imagine a filter for the school newspaper inbox. It catches junk mail, but sometimes it hides a real story tip. How would you measure both kinds of mistakes?',
        sections: [
          ['Give “positive” a precise meaning', 'Say a positive prediction means “junk.” Put the predicted labels across the top of a two-by-two table and the actual labels down the side. This confusion matrix shows four outcomes. Correctly flagged junk is a true positive. Real mail left in the inbox is a true negative.'],
          ['Separate false alarms from misses', 'A story tip flagged as junk is a false positive. Junk that slips into the inbox is a false negative. Both lower accuracy, the share of all messages classified correctly. The editor might care more about a missed story tip than an extra message to delete.'],
          ['Ask which group you are counting', 'Precision asks how many flagged messages really were junk, out of all flagged messages. Recall asks how many junk messages the filter caught, out of all actual junk. Both start with correctly flagged junk. Their denominators answer different questions.']
        ],
        example: 'Sketch a table for 20 fictional messages. Of 8 junk messages, 6 were flagged. Of 12 real messages, 2 were flagged. Check your totals. The filter caught 6 pieces of junk and correctly left 10 real messages in the inbox.',
        questions: [
          {
            question: 'A reporter’s real story tip lands in the junk folder. Which outcome is this?',
            options: ['False positive', 'False negative', 'True positive'],
            answer: 0,
            why: 'The filter predicted positive, meaning junk. The real label was ordinary mail, so that positive prediction was wrong.',
            hint: 'A positive prediction sends a message to junk.'
          },
          {
            question: 'In the 20-message example, what was the overall accuracy?',
            options: ['6 out of 8, or 75%.', '10 out of 12, or about 83%.', '16 out of 20, or 80%.'],
            answer: 2,
            why: 'Add the 6 correctly flagged messages to the 10 correctly delivered ones. Divide the total of 16 by all 20 messages.',
            hint: 'Count correct predictions in both categories.'
          },
          {
            question: 'A different filter catches 9 of 12 junk messages and flags 15 messages in total. What is its precision?',
            options: ['9 out of 12, or 75%.', '9 out of 15, or 60%.', '12 out of 15, or 80%.'],
            answer: 1,
            why: 'Of the 15 flagged messages, 9 really were junk. Using the 12 actual junk messages as the denominator would give recall.',
            hint: 'Precision looks inside the flagged folder.'
          }
        ]
      }
    ]
  },
  {
    id: 'tools',
    title: 'Practical AI tools',
    symbol: 'chats-circle',
    badge: 'Prompt designer',
    tool: 'prompt',
    link: 'Build a study prompt',
    summary: 'Write useful prompts and check the answers.',
    lessons: [
      {
        name: 'Choose the right tool',
        intro: 'You have a biology quiz on Friday. Your teacher allows AI for practice, but the answers you hand in must be your own.',
        sections: [
          ['Start with the job', 'For an exact quotation, open the original text. For arithmetic, a calculator gives a reproducible result. A text generator is useful for turning a short set of notes into practice questions with different wording.'],
          ['Keep the thinking yours', 'Try to recall the answer before reading feedback. Compare that feedback with your course notes, correct errors and put the tool away. Can you still explain the idea to a classmate?'],
          ['Combine tools in a sensible order', 'Write down what you need to learn first. Find an explanation in the assigned chapter, then use a school-approved tool to create practice questions if allowed. Keep the chapter handy to check each answer. When you need a precise result, choose a method you can repeat and show.']
        ],
        example: 'Plan a review session on cells. Pick a textbook diagram, ask for one question comparing two organelles and draw both from memory. Reopen the diagram and mark one detail you missed.',
        questions: [
          {
            question: 'Which use best fits this teacher’s permission?',
            options: [
              'Generate a response and submit it with a few words changed.',
              'Ask for one practice question, then try to answer on your own.',
              'Use a chatbot’s summary as your only source of quotations.'
            ],
            answer: 1,
            why: 'You are using the tool for practice and producing the answer yourself.',
            hint: 'Use the tool to give you something to practice.'
          },
          {
            question: 'You need the exact wording of a sentence from chapter 4. Which source should you use?',
            options: [
              'A generated summary of the chapter.',
              'A classmate’s paraphrase in a shared study guide.',
              'The assigned edition, open to the original passage.'
            ],
            answer: 2,
            why: 'The assigned edition lets you check the words, the page and the surrounding context yourself.',
            hint: 'Where can you compare the quotation word for word?'
          },
          {
            question: 'You want to check the mean of five measurements and show your work. Which plan is easiest for someone else to reproduce?',
            options: [
              'List the five values, then use a calculator to add them and divide by five.',
              'Ask two chatbots for the mean and report their shared answer.',
              'Estimate the middle value by looking at the list.'
            ],
            answer: 0,
            why: 'Showing the inputs and calculation lets a classmate repeat the result. Agreement between chatbots leaves the calculation unchecked.',
            hint: 'Look for both the original measurements and an explicit calculation.'
          }
        ]
      },
      {
        name: 'Write a focused prompt',
        intro: '“Help with history” leaves a lot to guess. Give the tool a task, enough context to do it and a format you can use.',
        sections: [
          ['Set the task and context', 'Name the skill you want to practice and the level of detail you need. If you supply material, use notes you have permission to share and leave out personal details.'],
          ['Describe a useful response', 'Specify a format such as two short questions, a comparison table or one hint. Tell the tool when to stop so you can try the next step. If the first result is too broad, revise one part of your prompt.'],
          ['Make success easy to check', 'Choose one sign that the response helped. For a review session, that might mean every question names a cause listed in your notes. If the tool wanders into another topic, keep the format and change the source instruction. Comparing versions helps you see which change fixed the problem.']
        ],
        example: 'Try “I’m reviewing causes of industrialization for grade 10 history. Use only the notes below. Ask one question about a cause and wait for my answer.” Now adapt it for a class where you want to practice comparing two ideas.',
        questions: [
          {
            question: 'The tool keeps giving away solutions. Which revision best addresses that problem?',
            options: [
              'Ask me one question and wait for my attempt before giving a hint.',
              'Make your response longer and more detailed.',
              'Explain everything at a high school level.'
            ],
            answer: 0,
            why: 'The new instruction specifies the order of the interaction and when to give help.',
            hint: 'Decide when the tool should show its feedback.'
          },
          {
            question: 'Which detail gives useful context for a history question without revealing private information?',
            options: [
              'My full name and student number.',
              'I’m in grade 10 and practicing how to compare two causes.',
              'A screenshot of my classmates’ grades.'
            ],
            answer: 1,
            why: 'The grade level and skill help set the difficulty. Personal records add no useful context here.',
            hint: 'Think about what would help a tutor choose a question.'
          },
          {
            question: 'Your questions are the right length but include topics outside the chapter. What change should you test first?',
            options: [
              'Ask for a more casual tone.',
              'Ask for every question in a table.',
              'Ask for questions based only on the approved notes you supply.'
            ],
            answer: 2,
            why: 'Limiting the source addresses the topic problem directly. Check the new questions against the notes afterward.',
            hint: 'Which instruction changes where the content comes from?'
          }
        ]
      },
      {
        name: 'Check a claim against evidence',
        intro: 'A chatbot says a new library program caused a rise in grades. The source it offers is an attendance log. Does the log support the claim?',
        sections: [
          ['Trace the evidence', 'Break the sentence into claims. Did the program happen? Did grades rise? Was the program the reason? Open the original source and check its author, dates and what it measured. A link alone proves very little.'],
          ['Match the strength of your words', 'An attendance log can show how many visits took place. It cannot establish what happened to students’ grades. Even if grades rose, other changes might explain the difference. Look for independent evidence or narrow your conclusion.'],
          ['Distinguish a contradiction from a gap', 'A claim is contradicted when the source says something incompatible with it. A claim lacks evidence when the source never settles the question. In a research project, keep a short record of the claim, the passage that bears on it and your verdict. Then decide what else you need to find out.']
        ],
        example: 'Use this fictional log. Wednesday saw 12 visits and Friday saw 18, with repeat visits allowed. Write one sentence the log supports, one that conflicts with it and one that would require an interview to check.',
        questions: [
          {
            question: 'A log records 18 visits on Friday. Which claim follows from that evidence alone?',
            options: ['18 different students visited.', 'Grades improved after the program.', 'The log recorded 18 Friday visits.'],
            answer: 2,
            why: 'Visits can include repeat visitors. The log tells us nothing about grades.',
            hint: 'Check which unit the log actually counts.'
          },
          {
            question: 'A summary reports 21 Friday visits, but the original log for that day lists 18. What is the verdict?',
            options: [
              'Supported because both numbers suggest a busy day.',
              'Contradicted because the counts differ for the same measure and date.',
              'Unclear because the log omits the visitors’ names.'
            ],
            answer: 1,
            why: 'The exact count is available and it conflicts with the summary. Names are irrelevant to a count of visits.',
            hint: 'Match the date, unit and number.'
          },
          {
            question: 'The summary credits a new poster for the increase. What would be the most defensible revision based on this log?',
            options: [
              'Visits rose by six. The log does not explain why.',
              'The poster attracted six additional students.',
              'The poster had no effect on visits.'
            ],
            answer: 0,
            why: 'The counts establish a difference of six visits. Neither a positive effect nor a lack of effect follows from those counts alone.',
            hint: 'Keep the measured change and identify what is still unknown.'
          }
        ]
      },
      {
        name: 'Guide a model with examples',
        intro: 'The school newspaper has a stack of event notices. You want to turn them into calendar entries with the same three fields. Can you show the tool exactly what counts as a good entry?',
        sections: [
          ['Demonstrate the pattern', 'A prompt with a few worked examples is called a few-shot prompt. Pair each sample input with the output you want. For instance, “Chess meets Thursday in Room 4” becomes “Chess | Thursday | Room 4.” These examples guide the current response without changing the model’s learned weights.'],
          ['Show what to do with missing details', 'If every example is complete, the model may fill an empty field with a plausible guess. Add an instruction to mark missing information as “unknown.” Then demonstrate it with “Choir meets Friday” and the entry “Choir | Friday | unknown.”'],
          ['Try a case the examples leave open', 'Save a fresh notice to test the result. Check each field against the original wording. If a notice lists two days, decide whether one line or two would be clearer. Add that rule and test another notice before publishing any entries.']
        ],
        example: 'Use the event, day and room format above. Convert “Robotics meets in the gym on Monday” and “Art club meets Tuesday.” Trade entries with a partner and underline every detail that appears in the original notices.',
        questions: [
          {
            question: 'Which addition turns a plain request into a few-shot prompt?',
            options: [
              'Two worked notices with their matching calendar entries.',
              'A request for two possible answers to one notice.',
              'A longer explanation of why the calendar matters.'
            ],
            answer: 0,
            why: 'A few-shot prompt shows multiple input and output pairs that demonstrate the task.',
            hint: 'Look for a demonstration the model can follow.'
          },
          {
            question: 'The notice says only “Art club meets Tuesday.” Which entry follows the missing-information rule?',
            options: ['Art club | Tuesday | Art room', 'Art club | Tuesday | unknown', 'Art club | unknown | Tuesday'],
            answer: 1,
            why: 'The day is known. Guessing a room could send students to the wrong place.',
            hint: 'Track the order of event, day and room.'
          },
          {
            question: 'Every sample produced the expected format. How can you check whether the instructions work on less familiar notices?',
            options: [
              'Verify that the prompt contains at least three sentences.',
              'Run only the first worked example again.',
              'Try a new notice with two meeting days and check it against your rule.'
            ],
            answer: 2,
            why: 'An unseen case tests whether the instructions cover the situation students will actually encounter.',
            hint: 'Choose a case that adds a complication.'
          }
        ]
      },
      {
        name: 'Turn notes into a study quiz',
        intro: 'You recognize a definition while reading, then draw a blank on the test. A short practice quiz can reveal the gap while you still have time to study.',
        sections: [
          ['Choose a small source', 'If your teacher allows AI practice, start with a few lines of your own shareable notes. Ask for questions that can be answered from those lines. Keep the original nearby so you can catch an invented detail or a question that needs information you never supplied.'],
          ['Recall before you reveal', 'Retrieval practice means trying to bring an idea to mind from memory. Request one question at a time and hide the notes while you answer. Explain the idea in your own words. If you get stuck, ask for a small hint, then try again before reading a full answer.'],
          ['Check the feedback and return later', 'Compare both your answer and the tool’s feedback with the source. Write a short correction for each missed idea. Return to those ideas in a later session using a fresh question. Changing the wording helps you check whether you can apply the idea in another situation.']
        ],
        example: 'Use this practice note. “A feature is an input. A label is the answer attached to an example.” Close the note and name a feature and a label from the airplane lab. Tomorrow try the same question with garden photos.',
        questions: [
          {
            question: 'Which activity makes you retrieve an idea from memory?',
            options: [
              'Highlight the definition while reading it.',
              'Rewrite a definition with the source open beside you.',
              'Close the notes and explain the idea in your own words.'
            ],
            answer: 2,
            why: 'Retrieval happens when you try to recall the answer before looking it up. You can check it afterward.',
            hint: 'When do you have to remember the idea yourself?'
          },
          {
            question: 'The answer key calls wingspan a label. Your source says wingspan is a measured input. How should you handle the conflict?',
            options: [
              'Check the original lab, correct the key and record why wingspan is a feature.',
              'Keep the answer key because the tool wrote both parts.',
              'Change the notes to agree with the latest response.'
            ],
            answer: 0,
            why: 'The classifier uses wingspan to predict a plane type. Checking the lab explains why the generated answer needs correction.',
            hint: 'Ask what the model receives and what it predicts.'
          },
          {
            question: 'You missed a question about features and labels. What is a useful way to revisit it tomorrow?',
            options: [
              'Read the same correct answer aloud several times.',
              'Identify the input and target in a new example, then verify both.',
              'Study only the questions you already answered correctly.'
            ],
            answer: 1,
            why: 'Trying a new situation tests whether you can apply the correction without relying on memorized wording.',
            hint: 'Find an option that combines delayed recall and a different example.'
          }
        ]
      }
    ]
  },
  {
    id: 'ethics',
    title: 'Ethics and responsibility',
    symbol: 'scales',
    badge: 'Critical thinker',
    tool: 'evidence',
    link: 'Check the evidence',
    summary: 'Spot bias, protect privacy and credit your work.',
    lessons: [
      {
        name: 'Whose examples are missing?',
        intro: 'A student builds a voice tool using recordings from one debate team. In a busy cafeteria, it often gets other students’ words wrong.',
        sections: [
          ['Look for gaps in the data', 'A narrow set of voices and quiet rooms may leave out accents and environments the tool will encounter. That can produce systematic differences in who gets accurate results. This is one route to bias.'],
          ['Look beyond an average', 'Compare errors in quiet and noisy settings and across a wider range of consenting speakers. Ask who is affected by mistakes. For important decisions, offer human review and a way to correct errors.'],
          ['Change one thing at a time', 'If quiet clips come from one group and noisy clips come from another, it is hard to tell which difference matters. With permission, compare the same speakers reading the same sentences in both settings. Keep the microphone and distance steady. Then try more speakers to see whether the pattern holds.']
        ],
        example: 'In a fictional test, all 90 quiet recordings are correct and all 10 noisy recordings are wrong. Work out the accuracy for each group and the overall score. Which number would you share with a student who needs captions in the cafeteria?',
        questions: [
          {
            question: 'What would best reveal the problem hidden by the overall score?',
            options: [
              'Test only the quiet recordings again.',
              'Compare accuracy in quiet rooms with accuracy in noisy rooms.',
              'Round the total percentage to the nearest ten.'
            ],
            answer: 1,
            why: 'Separate results reveal how poorly the tool works in one setting even when the overall score looks strong.',
            hint: 'Break down the score by the conditions that changed.'
          },
          {
            question: 'A team wants to isolate the effect of background noise. Which comparison is most useful?',
            options: [
              'Use a new microphone and new speakers only in the cafeteria.',
              'Compare short poems in a quiet room with long speeches in a noisy room.',
              'Record the same volunteers reading the same lines with and without background noise.'
            ],
            answer: 2,
            why: 'Holding speakers and words steady helps you study the effect of noise. The other comparisons change several things at once.',
            hint: 'Look for the pair that changes just the condition under study.'
          },
          {
            question: 'The training set contains only debate team members speaking in quiet rooms. Which issue should you investigate first?',
            options: [
              'Coverage bias because some speakers and settings are missing.',
              'A calculation error because every audio clip has a different length.',
              'A privacy problem simply because some words are difficult to hear.'
            ],
            answer: 0,
            why: 'The examples cover only part of the population and conditions where the tool will be used.',
            hint: 'Compare who appears in the data with who needs captions.'
          }
        ]
      },
      {
        name: 'Protect private information',
        intro: 'Your project group wants help organizing interview notes. The notes include names, details about families and personal stories.',
        sections: [
          ['Check before you share', 'A tool may store what you enter. Follow your school’s rules and use only approved tools. Keep names, contact details, grades and other private information out of prompts. Permission to interview someone does not automatically include permission to upload the recording.'],
          ['Use less information', 'A rare detail can identify a person even if you remove their name. Ask for a blank outline with invented examples instead. Fill it in yourself in the approved class workspace.'],
          ['Check the whole upload', 'A file can reveal more than its visible text. A screenshot may show account names, a class roster or comments in the margins. Read the entire screen before sharing. When you only need help with structure, describe the task in fresh words and skip the attachment.']
        ],
        example: 'An interview note reads “The only ninth grader on the varsity team takes the last bus home.” Circle the details that could identify someone. Now request a blank interview outline without including any part of that story.',
        questions: [
          {
            question: 'Your notes contain sensitive details. Which prompt protects classmates best?',
            options: [
              'Suggest a blank interview report outline using fictional examples.',
              'Here are the recordings. Remove the names for me.',
              'Here are initials and personal histories. Group them by topic.'
            ],
            answer: 0,
            why: 'The blank outline needs no private information. Audio and distinctive histories can reveal identities.',
            hint: 'Choose the option that sends no real interview material.'
          },
          {
            question: 'Which detail could identify a classmate even after you remove their name?',
            options: [
              'The interview project has three sections.',
              'The student is the only ninth grader on a particular varsity team.',
              'The topic concerns school activities.'
            ],
            answer: 1,
            why: 'A distinctive combination of grade and team membership can point to one person.',
            hint: 'Ask whether the description narrows the group to just one person.'
          },
          {
            question: 'A classmate agreed to an interview for your report. Does this settle whether you can upload it to another service?',
            options: [
              'Yes, if the file has a generic name.',
              'Yes, if the interview is shorter than a minute.',
              'No. Check the limits of the permission and your school’s rules before considering any upload.'
            ],
            answer: 2,
            why: 'Agreeing to a class interview does not automatically authorize another service to receive the recording.',
            hint: 'An interview and an upload are two different uses.'
          }
        ]
      },
      {
        name: 'Give credit and follow the rules',
        intro: 'One class allows AI for brainstorming. Another asks for an entirely independent draft. Your first step is to read the instructions for this assignment.',
        sections: [
          ['Ask when the boundary is unclear', 'Find out which tools and uses are allowed before you start. If the assignment forbids AI, work independently. A disclosure does not make a prohibited use acceptable.'],
          ['Leave an accurate record', 'If AI is allowed, record the tool, the task, what you used or discarded and how you checked it. Follow your teacher’s disclosure format. Cite the original evidence you actually read and be ready to explain your reasoning.'],
          ['Separate evidence from assistance', 'Citations point readers to the sources behind your claims. An AI disclosure describes how a tool contributed to the work. If a chatbot suggests an article, locate it, read it and decide what it actually supports before citing it. Your notes can record why you accepted or rejected each suggestion.']
        ],
        example: 'Suppose your teacher allowed brainstorming and you used a tool to suggest debate topics. Draft a disclosure naming the tool and explaining your choice. Separately, list the evidence you would need to support the argument you plan to make.',
        questions: [
          {
            question: 'Your teacher allows brainstorming only. What should you do after AI suggests a topic?',
            options: [
              'Ask for the whole essay and cite the chatbot.',
              'Submit a lightly edited AI draft.',
              'Research the topic, write your own argument and disclose the brainstorming as required.'
            ],
            answer: 2,
            why: 'Your work stays within the allowed use and gives an honest account of the help you received.',
            hint: 'The teacher permitted ideas. Who should create the argument?'
          },
          {
            question: 'A chatbot suggests a journal article that could support your argument. What should happen before you cite it?',
            options: [
              'Locate the original article, read it and check the relevant passage.',
              'Use the suggested citation if the title and year look plausible.',
              'Cite the first page that repeats the title.'
            ],
            answer: 0,
            why: 'The original article lets you verify its existence and decide whether the evidence supports your exact claim.',
            hint: 'Consider what a reader following your citation should find.'
          },
          {
            question: 'Your teacher requires an account of how you used AI. Which record best supports an accurate disclosure?',
            options: [
              'A list of every AI app you have ever tried.',
              'The tool used, what you asked, which ideas you kept and how you checked them.',
              'Only the final word count and due date.'
            ],
            answer: 1,
            why: 'A useful record shows what the tool contributed and what work you did yourself.',
            hint: 'Imagine explaining your decisions to someone who never saw the chat.'
          }
        ]
      },
      {
        name: 'Investigate a possible deepfake',
        intro: 'A voice clip in the class chat sounds like your principal canceling the spring concert. There is no date or link. How can you check the claim without spreading a rumor?',
        sections: [
          ['Separate the recording from the claim', 'A deepfake uses AI to imitate or alter someone’s voice or appearance. Even a genuine recording can mislead if the caption changes its date or leaves out a key sentence. You can investigate whether the concert is canceled even if you cannot identify how the clip was made.'],
          ['Trace the source', 'Look for the earliest available post and the full announcement. Check who published it, when it appeared and what happened just before and after the quote. Several reposts of the same recording still trace back to a single source. A strange pause or perfectly clear voice settles very little on its own.'],
          ['Verify before sharing', 'Check the school calendar and announcements through a channel you already know. Ask the organizer if the update remains unclear. If you find a correction, share the dated official information. Avoid reposting the questionable clip, especially if it targets someone.']
        ],
        example: 'Imagine the full recording says “Last April we had to cancel the concert, but this year we are on.” Write a two-sentence correction that identifies the missing context and tells classmates where to check this year’s date.',
        questions: [
          {
            question: 'Which step best checks whether the current concert was canceled?',
            options: [
              'Ask friends to vote on whether the voice sounds familiar.',
              'Check the latest school announcement and contact the concert organizer if needed.',
              'Count how many times the clip has been forwarded.'
            ],
            answer: 1,
            why: 'A current, direct update can settle the event question even when the recording’s origin is unknown.',
            hint: 'Who is responsible for the actual event schedule?'
          },
          {
            question: 'Four accounts repeat the same cropped clip. How many independent recordings have you found?',
            options: [
              'One because all four posts use the same recording.',
              'Four because the account names differ.',
              'It depends on how many people watched the reposts.'
            ],
            answer: 0,
            why: 'Reposting increases reach without adding independent evidence. Trace the source before treating posts as confirmation.',
            hint: 'Count the underlying recordings, then compare that with the number of reposts.'
          },
          {
            question: 'You find an authentic clip about last year’s canceled concert. What can you conclude about this year?',
            options: [
              'The same event must be canceled again.',
              'The recording must be AI-generated because the caption is wrong.',
              'The old recording leaves the status of this year’s concert unresolved.'
            ],
            answer: 2,
            why: 'An accurate recording can be paired with an inaccurate caption. You need a current source to establish the new date.',
            hint: 'Match the year of the source to the year of the claim.'
          }
        ]
      },
      {
        name: 'When should a human step in?',
        intro: 'A writing detector flags an essay that a student says they wrote independently. What evidence would a fair reviewer need before making a decision?',
        sections: [
          ['Notice the stakes', 'A bad playlist recommendation is easy to skip. A mistaken accusation can affect a grade and someone’s reputation. An AI detector can flag human work by mistake. A flag is a reason to examine the evidence carefully, and cannot by itself establish who wrote an essay.'],
          ['Watch for automation bias', 'Automation bias means giving a computer’s suggestion too much weight. A reviewer can reduce that risk by examining the assignment rules, the essay and the student’s account. An outline or revision history can help explain how an argument developed. A missing draft alone cannot prove misconduct.'],
          ['Make correction possible', 'Useful human oversight gives someone the information and authority to change a decision. A fair review process explains the concern privately, lets the student respond and identifies someone who can reconsider the outcome. If mistakes recur, the school should examine whether the tool belongs in that process.']
        ],
        example: 'Design a review for a fictional student who drafted an essay on paper. Identify two pieces of evidence they could offer, who should review them and how the student could challenge a mistaken decision.',
        questions: [
          {
            question: 'Which reaction best illustrates automation bias?',
            options: [
              'A teacher checks the essay against the assignment instructions.',
              'A reviewer asks a student to explain how they chose their evidence.',
              'A reviewer dismisses a dated outline because a detector flagged the essay.'
            ],
            answer: 2,
            why: 'The reviewer lets the automated result outweigh relevant evidence without examining it.',
            hint: 'Look for a decision that treats the computer as the final authority.'
          },
          {
            question: 'A student wrote the first draft by hand. What could help a reviewer understand the writing process?',
            options: [
              'A detector score printed in a larger font.',
              'The handwritten outline and the student’s explanation of revisions.',
              'An anonymous poll about whether the essay sounds polished.'
            ],
            answer: 1,
            why: 'Drafts and an explanation connect specific writing choices to the student’s process. A popularity vote cannot establish authorship.',
            hint: 'Choose evidence from the creation of the essay.'
          },
          {
            question: 'What makes a review process capable of correcting a mistaken flag?',
            options: [
              'A person can hear the student’s evidence and change the outcome.',
              'A person signs the detector report without reading the essay.',
              'The system shows the same score to a second person who cannot change it.'
            ],
            answer: 0,
            why: 'A meaningful review gives a person both the evidence and the authority to correct an error.',
            hint: 'Ask who can actually reverse the decision.'
          }
        ]
      }
    ]
  }
]

export const lessonKey = (m,i) => m.id + '/' + (i+1)
export const path = modules.flatMap(m => m.lessons.map((lesson,i)=>lessonKey(m,i)))
export const completed = (m,done) => m.lessons.filter((_,i)=>done.has(lessonKey(m,i))).length
export const score = done => path.filter(key=>done.has(key)).length * 10
export const nextKey = done => path.find(key=>!done.has(key))
export function loadProgress(text) {
  try {
    const ids = JSON.parse(text)
    if(Array.isArray(ids))return new Set(ids.filter(id=>path.includes(id)))
  } catch {}
  return new Set()
}
