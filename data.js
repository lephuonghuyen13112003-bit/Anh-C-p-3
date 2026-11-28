/* Dữ liệu bài tập B1 — thầy/cô có thể sửa hoặc thêm bài trực tiếp trong file này.
   Quy ước câu hỏi: type 'mcq' (a = chỉ số đáp án đúng), type 'tfng' (a: 0 = True, 1 = False, 2 = Not given).
   ev = đoạn bằng chứng trong bài (phải khớp chính xác với văn bản để được tô sáng). */
const DATA = {
  listening: [
    {
      id: 1,
      title: 'Joining a school club',
      topic: 'Hội thoại · Câu lạc bộ',
      lines: [
        ['Mai', 'Hi Nam, are you going to join a club this semester?'],
        ['Nam', 'Yes, I want to join the photography club. It meets every Wednesday afternoon.'],
        ['Mai', "Sounds fun! I'm thinking about the English club, but it meets on Thursday, and I have a piano lesson then."],
        ['Nam', 'What about the volunteer club? They meet on Friday, and this month they are cleaning the park near our school.'],
        ['Mai', "That's a great idea. I love being outdoors. How do I sign up?"],
        ['Nam', "You just write your name on the list in Mr. Hung's office before next Monday."],
        ['Mai', "Thanks! I'll go there after lunch."]
      ],
      questions: [
        { type: 'mcq', q: 'Which club does Nam want to join?', options: ['The photography club', 'The English club', 'The volunteer club', 'The music club'], a: 0, ev: 'I want to join the photography club' },
        { type: 'mcq', q: "Why can't Mai join the English club?", options: ['It is too difficult', 'She has a piano lesson on Thursday', 'It meets in the morning', "She doesn't like English"], a: 1, ev: 'I have a piano lesson then' },
        { type: 'mcq', q: 'What will the volunteer club do this month?', options: ['Plant trees', 'Visit a museum', 'Clean a park', 'Sell old books'], a: 2, ev: 'they are cleaning the park near our school' },
        { type: 'mcq', q: 'By when must Mai sign up?', options: ['Before this Friday', 'Before next Monday', 'Before next Wednesday', 'After lunch today'], a: 1, ev: 'before next Monday' },
        { type: 'mcq', q: 'Where is the sign-up list?', options: ['In the library', 'In the canteen', "In Mr. Hung's office", 'In the club room'], a: 2, ev: "in Mr. Hung's office" }
      ]
    },
    {
      id: 2,
      title: 'School trip announcement',
      topic: 'Thông báo · Chuyến tham quan',
      lines: [
        ['Announcer', 'Good morning, everyone. This is an important announcement about Saturday\'s trip to the science museum.'],
        ['Announcer', 'Because of the heavy rain forecast, the bus will leave at 8:30 instead of 7:30.'],
        ['Announcer', 'Please bring a raincoat, a notebook and a bottle of water.'],
        ['Announcer', "Lunch will be provided by the school, so you don't need to bring food."],
        ['Announcer', 'Students who cannot go should tell their homeroom teacher by Thursday. Thank you for listening.']
      ],
      questions: [
        { type: 'mcq', q: 'What is the announcement about?', options: ['A school exam', 'A trip to a science museum', 'A sports day', 'A music contest'], a: 1, ev: 'trip to the science museum' },
        { type: 'mcq', q: 'Why will the bus leave later than usual?', options: ['The driver is late', 'The museum opens late', 'Heavy rain is expected', 'Students need breakfast'], a: 2, ev: 'heavy rain forecast' },
        { type: 'mcq', q: 'What time will the bus leave?', options: ['7:30', '8:00', '8:30', '9:00'], a: 2, ev: '8:30' },
        { type: 'mcq', q: 'Which item is NOT mentioned?', options: ['A raincoat', 'A notebook', 'A camera', 'A bottle of water'], a: 2, ev: 'Please bring a raincoat, a notebook and a bottle of water' },
        { type: 'mcq', q: 'Who should students tell if they cannot go?', options: ['The principal', 'Their homeroom teacher', 'The bus driver', 'The museum staff'], a: 1, ev: 'tell their homeroom teacher by Thursday' }
      ]
    },
    {
      id: 3,
      title: "Linh's weekend",
      topic: 'Độc thoại · Kể về cuối tuần',
      lines: [
        ['Linh', 'Last weekend was really busy but enjoyable. On Saturday morning, I helped my grandmother in her small garden. We planted tomatoes and some herbs. In the afternoon, I met my friends at the library to prepare for our history project. We worked for three hours, then had ice cream. On Sunday, it rained all day, so I stayed home, cooked noodle soup with my mother, and watched a documentary about whales. I was tired, but I felt happy.']
      ],
      questions: [
        { type: 'mcq', q: 'What did Linh do on Saturday morning?', options: ['She went shopping', "She helped in her grandmother's garden", 'She studied history', 'She watched a documentary'], a: 1, ev: 'I helped my grandmother in her small garden' },
        { type: 'mcq', q: 'Where did Linh meet her friends?', options: ['At a café', 'At school', 'At the library', 'At the park'], a: 2, ev: 'I met my friends at the library' },
        { type: 'mcq', q: 'Why did she stay at home on Sunday?', options: ['She was ill', 'It rained all day', 'She had a test', 'Her friends were busy'], a: 1, ev: 'it rained all day' },
        { type: 'mcq', q: 'What did she cook with her mother?', options: ['Fried rice', 'Noodle soup', 'A cake', 'Vegetable salad'], a: 1, ev: 'cooked noodle soup with my mother' },
        { type: 'mcq', q: 'How did she feel at the end of the weekend?', options: ['Bored and tired', 'Tired but happy', 'Angry', 'Worried'], a: 1, ev: 'I was tired, but I felt happy' }
      ]
    },
    {
      id: 4,
      title: 'Calling a language centre',
      topic: 'Điện thoại · Đăng ký khóa học',
      lines: [
        ['Receptionist', 'Good afternoon, Sunshine Language Centre. How can I help you?'],
        ['Hoa', "Hello, I'd like to ask about the summer speaking course for students."],
        ['Receptionist', 'Of course. The course starts on June 10 and lasts six weeks. Classes are on Tuesday and Thursday evenings from 6 to 7:30.'],
        ['Hoa', 'How much is it?'],
        ['Receptionist', 'It costs 1,200,000 dong, but there is a 10 percent discount if you register before May 20.'],
        ['Hoa', "Great. I'll register next week then. Can I pay online?"],
        ['Receptionist', 'Yes, you can pay online or at the front desk.']
      ],
      questions: [
        { type: 'mcq', q: 'How long does the course last?', options: ['Four weeks', 'Six weeks', 'Ten weeks', 'Twelve weeks'], a: 1, ev: 'lasts six weeks' },
        { type: 'mcq', q: 'When are the classes?', options: ['Monday and Wednesday mornings', 'Tuesday and Thursday evenings', 'Saturday afternoons', 'Every evening'], a: 1, ev: 'Tuesday and Thursday evenings' },
        { type: 'mcq', q: 'How much does the course cost?', options: ['1,000,000 dong', '1,200,000 dong', '1,500,000 dong', '2,000,000 dong'], a: 1, ev: '1,200,000 dong' },
        { type: 'mcq', q: 'When can students get a discount?', options: ['If they pay online', 'If they bring a friend', 'If they register before May 20', 'If they join in June'], a: 2, ev: 'register before May 20' },
        { type: 'mcq', q: 'What will Hoa do next week?', options: ['Visit the centre', 'Register for the course', 'Take a test', 'Call again'], a: 1, ev: "I'll register next week" }
      ]
    }
  ],

  reading: [
    {
      id: 1,
      title: 'Should schools start later?',
      topic: 'Giáo dục · Giờ vào học',
      text: "Many students in Viet Nam get up before six o'clock to go to school. Some of them feel tired in the first lesson and find it hard to concentrate. Last year, a school in Da Nang tried a new schedule: classes began at 8:00 instead of 7:00. After six months, the teachers noticed some changes. Students were less sleepy, and fewer of them arrived late. Their test scores also improved slightly, especially in maths. However, not everyone was happy. Some parents said that they could not drive their children to school and then get to work on time. Others worried that students would go to bed later, which would make the problem worse. The school has decided to continue the experiment for another year and ask students and parents for their opinions.",
      vocab: [['concentrate', 'tập trung'], ['schedule', 'thời gian biểu'], ['improve', 'cải thiện'], ['experiment', 'cuộc thử nghiệm'], ['opinion', 'ý kiến']],
      questions: [
        { type: 'mcq', q: 'What was the main change at the school in Da Nang?', options: ['Lessons were shorter', 'Classes started one hour later', 'There were fewer subjects', 'Students had longer holidays'], a: 1, ev: 'classes began at 8:00 instead of 7:00' },
        { type: 'mcq', q: 'What happened after six months?', options: ['More students were late', 'Fewer students arrived late', 'Teachers left the school', 'Parents drove more slowly'], a: 1, ev: 'fewer of them arrived late' },
        { type: 'mcq', q: 'Why were some parents unhappy?', options: ['The school was too far', 'They could not take their children to school and still reach work on time', 'The lessons were too long', 'Test scores were lower'], a: 1, ev: 'they could not drive their children to school and then get to work on time' },
        { type: 'tfng', q: 'The school has stopped the new schedule.', a: 1, ev: 'The school has decided to continue the experiment for another year' },
        { type: 'tfng', q: 'Most students in the school went to bed earlier.', a: 2, ev: '' },
        { type: 'tfng', q: 'Test scores improved a little.', a: 0, ev: 'Their test scores also improved slightly' }
      ]
    },
    {
      id: 2,
      title: 'Green Week at our school',
      topic: 'Môi trường · Giảm rác thải nhựa',
      text: "Every year, our school holds a Green Week in March. This year, the main goal was to use less plastic. Students were asked to bring reusable water bottles and lunch boxes instead of plastic ones. The canteen stopped selling drinks in plastic cups and used paper cups instead. Each class also made a poster to show how to reduce plastic at home, and the best poster won a prize of 500,000 dong for the class fund. At the end of the week, the school counted its rubbish and found that it had thrown away 40 percent less plastic than the week before. Mr. Tuan, the organiser, said he was proud of the students, but he added that real change needs more than a single week. He hopes students will keep these habits all year.",
      vocab: [['reusable', 'có thể tái sử dụng'], ['reduce', 'giảm bớt'], ['organiser', 'người tổ chức'], ['habit', 'thói quen'], ['rubbish', 'rác']],
      questions: [
        { type: 'mcq', q: 'What was the main goal of Green Week this year?', options: ['To plant more trees', 'To save electricity', 'To use less plastic', 'To collect old clothes'], a: 2, ev: 'the main goal was to use less plastic' },
        { type: 'mcq', q: 'What did the canteen do?', options: ['It closed for a week', 'It used paper cups instead of plastic cups', 'It sold only fruit', 'It gave free lunch'], a: 1, ev: 'used paper cups instead' },
        { type: 'mcq', q: 'What does Mr. Tuan think?', options: ['One week is enough to change habits', 'Students did not try hard', 'Real change needs more than one week', 'The poster contest was a mistake'], a: 2, ev: 'real change needs more than a single week' },
        { type: 'tfng', q: 'The best poster won money for its class.', a: 0, ev: 'the best poster won a prize of 500,000 dong for the class fund' },
        { type: 'tfng', q: 'Green Week is held twice a year.', a: 1, ev: 'Every year, our school holds a Green Week in March' },
        { type: 'tfng', q: 'Teachers also made posters.', a: 2, ev: '' }
      ]
    },
    {
      id: 3,
      title: 'A weekend in Hoi An',
      topic: 'Du lịch · Blog chuyến đi',
      text: "Last month, my family spent a weekend in Hoi An, and it was one of the best trips I have ever had. We arrived on Friday evening and walked around the old town, where hundreds of colourful lanterns lit the streets. The next morning, we joined a cooking class and learned to make cao lau, a local noodle dish. In the afternoon, we rented bicycles and rode through the countryside to the beach. The weather was hot, so we swam for an hour. On Sunday, my brother wanted to buy clothes at the tailor shops, but the prices were higher than he expected, so he bought only a hat. I would like to go back, but next time I will stay longer and visit the My Son temples.",
      vocab: [['lantern', 'đèn lồng'], ['countryside', 'vùng quê'], ['tailor', 'thợ may'], ['expect', 'mong đợi'], ['local', 'địa phương']],
      questions: [
        { type: 'mcq', q: 'When did the family arrive in Hoi An?', options: ['Friday evening', 'Saturday morning', 'Saturday evening', 'Sunday morning'], a: 0, ev: 'We arrived on Friday evening' },
        { type: 'mcq', q: 'What did they do on Saturday morning?', options: ['They swam at the beach', 'They went to a cooking class', 'They visited temples', 'They went shopping'], a: 1, ev: 'we joined a cooking class' },
        { type: 'mcq', q: 'Why did the writer’s brother buy only a hat?', options: ['He did not like the clothes', 'The shops were closed', 'The prices were higher than he expected', 'He had no money at all'], a: 2, ev: 'the prices were higher than he expected' },
        { type: 'tfng', q: 'They travelled to the beach by bus.', a: 1, ev: 'we rented bicycles and rode through the countryside to the beach' },
        { type: 'tfng', q: 'They stayed in a hotel near the river.', a: 2, ev: '' },
        { type: 'tfng', q: 'The writer wants to visit the My Son temples next time.', a: 0, ev: 'next time I will stay longer and visit the My Son temples' }
      ]
    }
  ],

  speaking: {
    prompts: [
      { id: 1, title: 'My favourite hobby', prompt: 'Talk about your favourite hobby.', hints: ['What is it?', 'How often do you do it?', 'Why do you like it?', 'Would you recommend it to others?'], phrases: ["I'm really into", 'I usually', 'The reason why I like it is', 'For example', 'I would recommend'] },
      { id: 2, title: 'A memorable trip', prompt: 'Describe a trip that you remember very well.', hints: ['Where did you go and who with?', 'What did you do there?', 'What was the best part?', 'Would you go again?'], phrases: ['Last summer', 'We decided to', 'The best part was', 'It was an unforgettable', 'I would love to'] },
      { id: 3, title: 'My best friend', prompt: 'Describe your best friend.', hints: ['Who is he or she?', 'What does he or she look like?', 'What is his or her personality like?', 'Why are you good friends?'], phrases: ['We have known each other', 'He is the kind of person who', 'What I like most about', 'We both enjoy', 'I can always count on'] },
      { id: 4, title: 'Smartphones in class', prompt: 'Do you think students should use smartphones in class? Give reasons.', hints: ['What is your opinion?', 'Give two reasons.', 'What is the other side of the argument?', 'What is your conclusion?'], phrases: ['In my opinion', 'On the one hand', 'On the other hand', 'For example', 'To sum up'] },
      { id: 5, title: 'After high school', prompt: 'Talk about your plans after finishing high school.', hints: ['What do you want to study or do?', 'Why?', 'What do you need to prepare?', 'What difficulties might you face?'], phrases: ["I'm planning to", 'I hope to', 'In order to', 'As soon as', 'In the future'] },
      { id: 6, title: 'Protecting the environment', prompt: 'What can teenagers do to protect the environment?', hints: ['Name two or three actions.', 'Why are they useful?', 'What do you do yourself?', 'What should schools do?'], phrases: ['One thing we can do is', 'It helps to', 'Because', 'Personally, I', 'If everyone'] }
    ],
    readAloud: [
      'I usually walk to school with my best friend because we live in the same neighbourhood.',
      'Although it was raining heavily, we decided to continue our picnic in the park.',
      'Learning a foreign language helps you understand different cultures and meet new people.',
      'Would you mind telling me how to get to the nearest library?',
      'The weather forecast says it will be sunny and warm throughout the weekend.',
      'My brother has been studying English for three years, and he wants to become a pilot.'
    ]
  },

  writing: [
    { id: 1, title: 'Email to a pen friend', type: 'Email thân mật', min: 100, max: 130, prompt: 'Write an email (100–130 words) to your pen friend. Tell him or her about your hometown: where it is, what people do there, and why you like it.', tips: ['Mở đầu: Dear ... / Hi ...,', 'Chia 2–3 đoạn ngắn', 'Kết thư: Write back soon! / Best wishes,'], linkers: ['and', 'but', 'because', 'also', 'for example', 'so'] },
    { id: 2, title: 'Online learning', type: 'Đoạn văn nêu ý kiến', min: 120, max: 150, prompt: 'Some students think learning online is better than learning in a classroom. Write a paragraph (120–150 words) giving your opinion.', tips: ['Câu chủ đề nêu rõ quan điểm', '2 lý do + ví dụ', 'Câu kết lặp lại ý kiến'], linkers: ['firstly', 'secondly', 'for example', 'however', 'in addition', 'in conclusion'] },
    { id: 3, title: 'A person I admire', type: 'Miêu tả người', min: 120, max: 150, prompt: 'Write a paragraph (120–150 words) about a person you admire. Say who this person is, what he or she does, and why you admire him or her.', tips: ['Giới thiệu người đó', 'Miêu tả tính cách + 1 câu chuyện nhỏ', 'Nêu bài học em học được'], linkers: ['who', 'because', 'for example', 'besides', 'as a result', 'that is why'] },
    { id: 4, title: 'Birthday party invitation', type: 'Email mời', min: 80, max: 110, prompt: 'Write an email (80–110 words) to invite a friend to your birthday party. Give the date, time, place, and what you will do together.', tips: ['Nêu rõ When / Where / What', 'Dùng: I would like to invite you to...', 'Kết: Please let me know if you can come.'], linkers: ['and', 'then', 'after that', 'so', 'if', 'because'] },
    { id: 5, title: 'School uniforms', type: 'Đoạn văn nêu ý kiến', min: 120, max: 150, prompt: 'Should students wear school uniforms? Write a paragraph (120–150 words) to give your opinion and support it with reasons.', tips: ['Nêu quan điểm ngay câu đầu', 'Mỗi lý do một câu + ví dụ', 'Thừa nhận ý kiến trái chiều bằng "Although..."'], linkers: ['in my opinion', 'although', 'for example', 'moreover', 'therefore', 'to sum up'] }
  ]
};
