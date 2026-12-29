// Each lesson has one scored check. Only a correct answer earns the lesson's points.
export const modules = [
  {
    id:'foundations', title:'AI fundamentals', symbol:'circuitry', badge:'Pattern finder', tool:'classifier', link:'Test the plane classifier',
    summary:'See how examples turn into predictions.',
    lessons:[
      {
        name:'What makes a system learn?',
        intro:'Imagine sorting photos from a school garden. You want separate albums for trees, flowers and insects. How would you teach a computer to do it?',
        sections:[
          ['Rules and examples','You could write a rule that files every mostly green photo under trees. But what about a green beetle? Machine learning takes a different approach. You provide examples, and a program uses them to build a model that recognizes patterns.'],
          ['The role of a label','A label is the answer attached to an example, such as “insect.” In supervised learning, the model uses those answers during training. Once trained, it can predict a category for a photo it has never seen. Choosing a category is called classification.']
        ],
        example:'If every insect in your collection sits on a leaf, the model might use the background as a clue. Try photos of insects on bark or pavement to see whether that clue misleads it.',
        question:'Which step is an example of supervised learning?',
        options:['Sort photos by the month they were taken.','Learn from photos marked tree, flower or insect.','Move photos with “tree” in the filename to one album.'],
        answer:1, why:'The marked photos pair each example with an answer. The other two methods follow fixed instructions.',hint:'Look for examples that already have answers attached.'
      },
      {
        name:'Testing a prediction',
        intro:'A paper airplane has a 12 cm wingspan and an 18 cm body. Is it a glider or a dart? A simple model can look for similar planes.',
        sections:[
          ['Measuring similarity','The wingspan and body length are features, or measurable inputs. In the AI Lab, each example is a dot on a graph. Nearby dots have similar measurements. A nearest-neighbor classifier asks those nearby examples to vote.'],
          ['Save examples for a fair test','A model that recognizes every plane it has already seen might still fail on a new one. Set aside labeled examples before training. Use these unseen examples to compare the predictions with the labels.']
        ],
        example:'If two of the three nearest planes are labeled dart, the model predicts dart. The vote describes these neighbors. It does not tell you the actual chance that the plane is a dart.',
        question:'Which test gives the best evidence that your model works on new planes?',
        options:['Test on different planes with known labels that you held out.','Ask the model to label its training set again.','Remove every example it got wrong and score it again.'],
        answer:0,why:'A held-out set tests whether the learned pattern transfers to examples the model hasn’t used.',hint:'A fair test needs new examples and a way to check the answer.'
      },
      {
        name:'How text gets generated',
        intro:'Finish the phrase “The school band played a…” You might guess “song,” “march” or “concert.” A language model faces a similar choice.',
        sections:[
          ['Text becomes tokens','A token can be a word, part of a word or a punctuation mark. During training, a language model learns patterns in how tokens appear together. To generate a reply, it estimates which tokens could come next, selects one and repeats the process with the longer text.'],
          ['Why a fluent answer can be wrong','The words in a made-up book title can fit together beautifully. That makes them plausible text. You still need a library catalog or another reliable source to establish that the book exists. A convincing invented detail is often called a hallucination.']
        ],
        example:'Add “at halftime” to the band example. That context might make a march more likely. More context can guide an answer, but it cannot guarantee a true one.',
        question:'A chatbot gives a very specific quotation and page number. What does this show?',
        options:['It must have opened that edition of the book.','The quotation is safe to cite because it has a page number.','It can generate the form of a citation. I still need to check the book.'],
        answer:2,why:'Generating a citation and checking a source are separate tasks. Open the right edition and read the passage.',hint:'Think about the difference between plausible text and evidence.'
      }
    ]
  },
  {
    id:'tools', title:'Practical AI tools', symbol:'chats-circle', badge:'Prompt designer', tool:'prompt', link:'Build a study prompt',
    summary:'Write useful prompts and check the answers.',
    lessons:[
      {
        name:'Choose the right tool',
        intro:'You have a biology quiz on Friday. Your teacher allows AI for practice, but the answers you hand in must be your own.',
        sections:[
          ['Start with the job','For an exact quotation, open the original text. For arithmetic, a calculator gives a reproducible result. A text generator is useful for turning a short set of notes into practice questions with different wording.'],
          ['Keep the thinking yours','Try to recall the answer before reading feedback. Compare that feedback with your course notes, correct errors and put the tool away. Can you still explain the idea to a classmate?']
        ],
        example:'For a quiz on cells, ask for a question comparing two organelles. Draw their functions from memory before asking for a hint.',
        question:'Which use best fits this teacher’s permission?',
        options:['Generate a response and submit it with a few words changed.','Ask for one practice question, then try to answer on your own.','Use a chatbot’s summary as your only source of quotations.'],
        answer:1,why:'You are using the tool for practice and producing the answer yourself.',hint:'Use the tool to give you something to practice.'
      },
      {
        name:'Write a focused prompt',
        intro:'“Help with history” leaves a lot to guess. Give the tool a task, enough context to do it and a format you can use.',
        sections:[
          ['Set the task and context','Name the skill you want to practice and the level of detail you need. If you supply material, use notes you have permission to share and leave out personal details.'],
          ['Describe a useful response','Specify a format such as two short questions, a comparison table or one hint. Tell the tool when to stop so you can try the next step. If the first result is too broad, revise one part of your prompt.']
        ],
        example:'“I’m reviewing causes of industrialization for grade 10 history. Use only the notes below. Ask one question about a cause and wait for my answer before offering feedback.”',
        question:'The tool keeps giving away solutions. Which revision best addresses that problem?',
        options:['Ask me one question and wait for my attempt before giving a hint.','Make your response longer and more detailed.','Explain everything at a high school level.'],
        answer:0,why:'The new instruction specifies the order of the interaction and when to give help.',hint:'Decide when the tool should show its feedback.'
      },
      {
        name:'Check a claim against evidence',
        intro:'A chatbot says a new library program caused a rise in grades. The source it offers is an attendance log. Does the log support the claim?',
        sections:[
          ['Trace the evidence','Break the sentence into claims. Did the program happen? Did grades rise? Was the program the reason? Open the original source and check its author, dates and what it measured. A link alone proves very little.'],
          ['Match the strength of your words','An attendance log can show how many students came. It cannot establish what happened to their grades. Even if grades rose, other changes might explain the difference. Look for independent evidence or narrow your conclusion.']
        ],
        example:'“Attendance rose from 12 visits to 18” describes invented example counts. “The program raised grades” would require different evidence.',
        question:'A log records 18 visits on Friday. Which claim follows from that evidence alone?',
        options:['18 different students visited.','Grades improved after the program.','The log recorded 18 Friday visits.'],
        answer:2,why:'Visits can include repeat visitors. The log tells us nothing about grades.',hint:'Check which unit the log actually counts.'
      }
    ]
  },
  {
    id:'ethics', title:'Ethics and responsibility', symbol:'scales', badge:'Critical thinker', tool:'evidence', link:'Check the evidence',
    summary:'Spot bias, protect privacy and credit your work.',
    lessons:[
      {
        name:'Whose examples are missing?',
        intro:'A student builds a voice tool using recordings from one debate team. In a busy cafeteria, it often gets other students’ words wrong.',
        sections:[
          ['Look for gaps in the data','A narrow set of voices and quiet rooms may leave out accents and environments the tool will encounter. That can produce systematic differences in who gets accurate results. This is one route to bias.'],
          ['Look beyond an average','Compare errors in quiet and noisy settings and across a wider range of consenting speakers. Ask who is affected by mistakes. For important decisions, offer human review and a way to correct errors.']
        ],
        example:'Suppose a fictional test has 90 correct transcripts out of 90 quiet recordings and zero out of 10 noisy ones. The overall score is 90%, but it misses every noisy recording.',
        question:'What would best reveal the problem hidden by the overall score?',
        options:['Test only the quiet recordings again.','Compare accuracy in quiet rooms with accuracy in noisy rooms.','Round the total percentage to the nearest ten.'],
        answer:1,why:'Separate results reveal how poorly the tool works in one setting even when the overall score looks strong.',hint:'Break down the score by the conditions that changed.'
      },
      {
        name:'Protect private information',
        intro:'Your project group wants help organizing interview notes. The notes include names, details about families and personal stories.',
        sections:[
          ['Check before you share','A tool may store what you enter. Follow your school’s rules and use only approved tools. Keep names, contact details, grades and other private information out of prompts. Permission to interview someone does not automatically include permission to upload the recording.'],
          ['Use less information','A rare detail can identify a person even if you remove their name. Ask for a blank outline with invented examples instead. Fill it in yourself in the approved class workspace.']
        ],
        example:'“Suggest headings for a report comparing three fictional interviews about school lunches.” This asks for structure without sharing a single classmate’s story.',
        question:'Your notes contain sensitive details. Which prompt protects classmates best?',
        options:['Suggest a blank interview report outline using fictional examples.','Here are the recordings. Remove the names for me.','Here are initials and personal histories. Group them by topic.'],
        answer:0,why:'The blank outline needs no private information. Audio and distinctive histories can reveal identities.',hint:'Choose the option that sends no real interview material.'
      },
      {
        name:'Give credit and follow the rules',
        intro:'One class allows AI for brainstorming. Another asks for an entirely independent draft. Your first step is to read the instructions for this assignment.',
        sections:[
          ['Ask when the boundary is unclear','Find out which tools and uses are allowed before you start. If the assignment forbids AI, work independently. A disclosure does not make a prohibited use acceptable.'],
          ['Leave an accurate record','If AI is allowed, record the tool, the task, what you used or discarded and how you checked it. Follow your teacher’s disclosure format. Cite the original evidence you actually read and be ready to explain your reasoning.']
        ],
        example:'Sample disclosure, only if true: “I used a text generator to suggest debate questions. I selected one, checked the claims in our textbook and wrote the argument myself.”',
        question:'Your teacher allows brainstorming only. What should you do after AI suggests a topic?',
        options:['Ask for the whole essay and cite the chatbot.','Submit a lightly edited AI draft.','Research the topic, write your own argument and disclose the brainstorming as required.'],
        answer:2,why:'Your work stays within the allowed use and gives an honest account of the help you received.',hint:'The teacher permitted ideas. Who should create the argument?'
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
