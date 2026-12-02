// Real Mandal -> Village -> FPS Ration Shop catalog for Government PDS Supply Portal
// Provides authentic mandals & villages across Andhra Pradesh, Telangana, Tamil Nadu,
// Karnataka, and other key states, with deterministic multi-mandal/village/shop generation
// fallback for any additional district across India.
(function initGovGeoCatalog(globalScope) {
  const REAL_MANDALS_AND_VILLAGES = {
    'Andhra Pradesh': {
      'Bapatla': {
        'Addanki': ['Addanki', 'Dharmavaram', 'Gopalapuram', 'Kalavakuru', 'Manikeswaram', 'Mylavaram', 'Singarakonda', 'Thimmayapalem', 'Vemparala'],
        'Amruthalur': ['Amruthalur', 'Bodapadu', 'Govada', 'Inturu', 'Kuchipudi', 'Mulpuru', 'Panchalavaram', 'Yadavuru'],
        'Ballikurava': ['Ballikurava', 'Guntupalli', 'Komminenivaripalem', 'Kondamanjuluru', 'Kopperapadu', 'Mallayapalem', 'Mukteswaram', 'Uppumaguluru', 'Vaidana'],
        'Bapatla': ['Bapatla', 'Cheruvujammulapalem', 'Jillellamudi', 'Maruproluvaripalem', 'Mulapalem', 'Murukondapadu', 'Poondla', 'Vedullapalli'],
        'Bhattiprolu': ['Addepalli', 'Bhattiprolu', 'Gorigapudi', 'Ilavaram', 'Konetipuram', 'Pallekona', 'Pedapulivarru', 'Vellaturu'],
        'Cherukupalli': ['Arepalli', 'Balusulapalem', 'Cherukupalli', 'Gudavalli', 'Kanagala', 'Kavuru', 'Nidubrolu', 'Rajavolu'],
        'Chinaganjam': ['Chinaganjam', 'Chintagumpalli', 'Gonasapudi', 'Kadavakuduru', 'Motupalli', 'Pallepalem', 'Pedaganjam', 'Santaravuru'],
        'Chirala': ['Chirala', 'Epurupalem', 'Ipurupalem', 'Kothapeta', 'Perala', 'Ramnagar', 'Vodarevu'],
        'Inkollu': ['Bhimavaram', 'Duddukur', 'Gangavaram', 'Hanumojipalem', 'Inkollu', 'Koniki', 'Nagandla', 'Pavuluru', 'Pusapadu'],
        'J. Panguluru': ['Alavalapadu', 'Budawada', 'Chandrapadu', 'Janakavaram Panguluru', 'Kondamur', 'Kotapadu', 'Muppavaram', 'Reningavaram'],
        'Karamchedu': ['Daggubadu', 'Karamchedu', 'Kesavarappadu', 'Kodavalivaripalem', 'Kunkalamarru', 'Swarna'],
        'Karlapalem': ['Buddam', 'Chintayapalem', 'Ganapavaram', 'Karlapalem', 'Pedagollapalem', 'Yazali'],
        'Kolluru': ['Ananthavaram', 'Chiluvuru', 'Dindi', 'Donepudi', 'Kolluru', 'Pedalanka', 'Potarlanka'],
        'Korisapadu': ['Anamanamur', 'Dyvala Ravuru', 'Korisapadu', 'Medarametla', 'Pichikalagudipadu', 'Ravinuthala', 'Tammavaram'],
        'Martur': ['Bobbepalli', 'Bollapalli', 'Dronadula', 'Jonnathali', 'Kolalapudi', 'Konanki', 'Lakkavaram', 'Martur', 'Rajupalem', 'Valaparla'],
        'Nagaram': ['Dhulipudi', 'Edupalli', 'Nagaram', 'Pedamaddali', 'Pudivada', 'Siripuram', 'Syamalapuram'],
        'Nizampatnam': ['Adavuladeevi', 'Amudalapalli', 'Dindi', 'Gokarnamatam', 'Kothapalem', 'Nizampatnam', 'Pallapatla', 'Pragnapuram'],
        'Parchur': ['Annambhotlavaripalem', 'Cherukuru', 'Devarapalli', 'Edubadu', 'Gollapudi', 'Inagallu', 'Nagulapalem', 'Nutalapadu', 'Parchur', 'Upputur'],
        'Pittalavanipalem': ['Alluru', 'Chandole', 'Khajipalem', 'Komali', 'Pittalavanipalem', 'Sangupalem Koduru'],
        'Repalle': ['Bethapudi', 'Chatragadda', 'Isukapalli', 'Karumuru', 'Nalluru', 'Peteru', 'Repalle', 'Singupalem'],
        'Santhamaguluru': ['Elchuru', 'Gurijepalli', 'Kommalapadu', 'Kopparam', 'Kundurru', 'Makkenavaripalem', 'Santhamaguluru', 'Vellalacheruvu'],
        'Tsundur': ['Alapadu', 'Chinaravuru', 'Edlapalli', 'Manduru', 'Modukuru', 'Tsundur', 'Valiveru', 'Vejendla'],
        'Vemuru': ['Chavali', 'Jampani', 'Kuchipudi', 'Penumarru', 'Peravali', 'Varahapuram', 'Vemuru'],
        'Vetapalem': ['Challareddypalem', 'Desayapeta', 'Kothapeta', 'Pandillapalli', 'Pullaripalem', 'Ramannapeta', 'Vetapalem'],
        'Yeddanapudi': ['Annavaram', 'Gannavaram', 'Jagarlamudi', 'Poluru', 'Punuru', 'Vinjanampadu', 'Yanamadala', 'Yeddanapudi']
      },
      'Prakasam': {
        'Ongole': ['Ongole', 'Cheekatigalapalem', 'Devarampadu', 'Karavadi', 'Koparavalli', 'Mukthinuthalapadu', 'Pelluru', 'Pernamitta', 'Troovagunta'],
        'Chimakurthy': ['Budavada', 'Chimakurthy', 'Devarapalem', 'Manchamvaripalem', 'Mylavaram', 'Nippulapadu', 'Pallamalli', 'Rajahmundry Colony'],
        'Darsi': ['Bandiveligandla', 'Chandaluru', 'Darsi', 'East Veerayapalem', 'Gundlasamudram', 'Kurichedu Road', 'Potakamuru', 'Rajampalli'],
        'Markapur': ['Bhoopathipalli', 'Chintakunta', 'Gajjalakonda', 'Markapur', 'Pedda Nagulavaram', 'Rayavaram', 'Thippannapalem'],
        'Giddalur': ['Ambavaram', 'Diguvametta', 'Giddalur', 'Kongalaveedu', 'Mundlapadu', 'Podili Road', 'Sanjeevaraopeta'],
        'Kanigiri': ['Bommireddypalli', 'Chakirala', 'Kanigiri', 'Machavaram', 'Punugodu', 'Talluru', 'Valicherla'],
        'Podili': ['Ayyavaripalli', 'Kambhalapadu', 'Madalavaripalem', 'Podili', 'Ramulaveedu', 'Suddapalli', 'Zuvvigunta'],
        'Singarayakonda': ['Bingi', 'Kalikivaya', 'Mulaguntapadu', 'Pakala', 'Singarayakonda', 'Somarajupalli'],
        'Tangutur': ['Alakurapadu', 'Ananthavaram', 'Juvvalapalem', 'Kanduluru', 'Karumanchi', 'Tangutur', 'Valluru'],
        'Kothapatnam': ['Alluru', 'Ethamukkala', 'Gundamala', 'Kothapatnam', 'Motumala', 'Padarthi', 'Raju Palem'],
        'Maddipadu': ['Doddavarappadu', 'Edugundlapadu', 'Gundlapalli', 'Keerthipadu', 'Maddipadu', 'Rachavaripalem', 'Vellampalli'],
        'Santhanuthalapadu': ['Chilakapadu', 'Endluru', 'Gummalamapadu', 'Mynampadu', 'Pernamitta', 'Rudravaram', 'Santhanuthalapadu'],
        'Naguluppalapadu': ['Chadalawada', 'Kanuparthi', 'Maddiralapadu', 'Naguluppalapadu', 'Raparla', 'Thimmasamudram', 'Uppugunduru'],
        'Cumbum': ['Aurangabad', 'Cumbum', 'Hazaratgudem', 'Jangamguntla', 'Kandulapuram', 'Lanjakota', 'Ravipadu'],
        'Yerragondapalem': ['Boyalapalli', 'Ganjivaripalli', 'Kolukula', 'Narasayapalem', 'Palutla', 'Venkatadripalem', 'Yerragondapalem']
      },
      'Guntur': {
        'Guntur East': ['Guntur East', 'Ananthavarappadu', 'Budampadu', 'Etukuru', 'Gorantla', 'Nallapadu', 'Reddypalem'],
        'Guntur West': ['Guntur West', 'Arundelpet', 'Brodipet', 'Chowdavaram', 'Lakshmipuram', 'Pattabhipuram', 'Vengalayapalem'],
        'Mangalagiri': ['Atmakur', 'Chinnakakani', 'Kaza', 'Mangalagiri', 'Navuluru', 'Nidamarru', 'Nowluru', 'Pedavadlapudi'],
        'Tadepalle': ['Chirravuru', 'Gundimeda', 'Ippatam', 'Kunchanapalli', 'Mellempudi', 'Praturu', 'Tadepalle', 'Undavalli'],
        'Tenali': ['Angalakuduru', 'Burripalem', 'Chinaravuru', 'Gudiwada', 'Kattevaram', 'Kolakaluru', 'Pedaravuru', 'Tenali'],
        'Ponnur': ['Aremanda', 'Chintalapudi', 'Doppalapudi', 'Jupudi', 'Kondamudi', 'Mannava', 'Mulukuduru', 'Nidubrolu', 'Ponnur'],
        'Pedakakani': ['Agathavarappadu', 'Devarayabhotlapalem', 'Gollamudi', 'Koppuravuru', 'Namburu', 'Pedakakani', 'Takkellapadu', 'Uppalapadu', 'Venigandla'],
        'Tadikonda': ['Bandarupalli', 'Bejathpuram', 'Damuluru', 'Kantheru', 'Lam', 'Motadaka', 'Nidumukkala', 'Ponnekallu', 'Tadikonda'],
        'Prathipadu': ['Edulapalem', 'Gottipadu', 'Kondepadu', 'Mallayapalem', 'Nadimpalem', 'Prathipadu', 'Tikkireddypalem', 'Vangipuram'],
        'Chebrolu': ['Chebrolu', 'Gundavaram', 'Manchala', 'Narakoduru', 'Pathareddipalem', 'Sekuru', 'Suddepalli', 'Vadlamudi', 'Vejendla'],
        'Duggirala': ['Chintalapudi', 'Duggirala', 'Emani', 'Godavarru', 'Kantamraju Konduru', 'Morampudi', 'Pedapalem', 'Tummapudi'],
        'Phirangipuram': ['Aminabad', 'Bethapudi', 'Erraguntlapadu', 'Gundlapadu', 'Merikapudi', 'Phirangipuram', 'Repudi', 'Sirangipalem'],
        'Medikonduru': ['Dokiparru', 'Korrapadu', 'Mandapadu', 'Medikonduru', 'Paladugu', 'Perecherla', 'Potlapadu', 'Siripuram'],
        'Thullur': ['Abbarajupalem', 'Ananthavaram', 'Dondapadu', 'Lingayapalem', 'Mandadam', 'Malkapuram', 'Nelapadu', 'Rayapudi', 'Thullur', 'Velagapudi']
      },
      'NTR': {
        'Vijayawada Central': ['Ajit Singh Nagar', 'Governorpet', 'Moghalrajpuram', 'Patamata', 'Satyaranarayana Puram', 'Vijayawada Central'],
        'Vijayawada East': ['Auto Nagar', 'Benz Circle', 'Bharathi Nagar', 'Currency Nagar', 'Gunadala', 'Krishna Lanka', 'Vijayawada East'],
        'Vijayawada West': ['Bhavanipuram', 'Chittinagar', 'Kothapet', 'One Town', 'Vidyadharapuram', 'Vijayawada West'],
        'Vijayawada North': ['Ayodhya Nagar', 'Devi Nagar', 'Madhura Nagar', 'Payakapuram', 'Prakash Nagar', 'Singh Nagar'],
        'Vijayawada Rural': ['Ambapuram', 'Enikepadu', 'Gollapudi', 'Jakampudi', 'Nidamanuru', 'Nunna', 'Pathapadu', 'Prasadampadu', 'Ramavarappadu'],
        'Ibrahimpatnam': ['Chilukuru', 'Damuluru', 'Eelaprolu', 'Guntupalli', 'Ibrahimpatnam', 'Jupudi', 'Kondapalli', 'Moolapadu', 'Zami Navepothavaram'],
        'Mylavaram': ['Chandragudem', 'Dasullapalem', 'Ganapavaram', 'Keerthirayanigudem', 'Morasumilli', 'Mylavaram', 'Pondugala', 'Tholukodu'],
        'Nandigama': ['Ambarupeta', 'Chandapuram', 'Gollamudi', 'Kethaveeruni Padu', 'Magallu', 'Munagacherla', 'Nandigama', 'Pallagiri', 'Raghavapuram'],
        'Jaggayyapeta': ['Annavaram', 'Balusupadu', 'Budawada', 'Chillakallu', 'Gandrai', 'Jaggayyapeta', 'Muktyala', 'Shermohammadpeta', 'Torraguntapalem'],
        'Kanchikacherla': ['Chevitikallu', 'Gandepalli', 'Gottimukkala', 'Kanchikacherla', 'Keesara', 'Mogaluru', 'Paritala', 'Pendyala'],
        'Tiruvuru': ['Akkalapalem', 'Chintalapadu', 'Ganugapadu', 'Gopavaram', 'Kokilampadu', 'Mustikuntla', 'Nadim Tiruvuru', 'Tiruvuru', 'Wamja'],
        'Vissannapet': ['Chandrupatla', 'Kalagara', 'Korlamanda', 'Narasapuram', 'Putrela', 'Tatarsapuram', 'Vemireddipalli', 'Vissannapet'],
        'G. Konduru': ['Atukuru', 'Chevuturu', 'Duggiralapadu', 'G. Konduru', 'Kadimpothavaram', 'Kavutaram', 'Nandigama', 'Vellaturu']
      },
      'Palnadu': {
        'Narasaraopet': ['Jonnalagadda', 'Kesavanapalli', 'Kondakavuru', 'Lingamguntla', 'Narasaraopet', 'Palapadu', 'Petlurivaripalem', 'Ravipadu'],
        'Chilakaluripet': ['Boppudi', 'Chilakaluripet', 'Edavalli', 'Gottipadu', 'Kavuturu', 'Murikipudi', 'Pasumarru', 'Purushothapatnam', 'Tatapudi'],
        'Sattenapalli': ['Abburu', 'Bhatluru', 'Dhulipalla', 'Gundlapalli', 'Kankanalapalli', 'Nandigama', 'Panidem', 'Sattenapalli', 'Vaddavalli'],
        'Piduguralla': ['Brahmanapalli', 'Guttikonda', 'Janapadu', 'Jillella', 'Julakallu', 'Kamepalli', 'Karalapadu', 'Piduguralla', 'Tummalacheruvu'],
        'Macherla': ['Bhavapuram', 'Kambhampadu', 'Koppunuru', 'Macherla', 'Mutukuru', 'Nagulavaram', 'Pasuvemula', 'Rayavaram'],
        'Vinukonda': ['Brahmanapalli', 'Chintalacheruvu', 'Dondapadu', 'Kothapalem', 'Narasarayanipalem', 'Sivapuram', 'Ummadivaram', 'Vinukonda'],
        'Gurazala': ['Charlagudipadu', 'Daida', 'Gogulapadu', 'Gurazala', 'Jangamaheswarapuram', 'Madugula', 'Pulipadu', 'Telukutla'],
        'Amaravathi': ['Amaravathi', 'Dharanikota', 'Didugu', 'Endroyi', 'Jupudi', 'Karlapudi', 'Lemalle', 'Madduru', 'Vaikuntapuram']
      },
      'Krishna': {
        'Machilipatnam': ['Arisepalli', 'Chilakalapudi', 'Gokavaram', 'Machilipatnam', 'Manginapudi', 'Pedapatnam', 'Rudravaram', 'Tavisipudi'],
        'Gudivada': ['Bethavolu', 'Billapadu', 'Bommuluru', 'Chilakamudi', 'Gudivada', 'Lingavaram', 'Moturu', 'Ramachandrapuram', 'Valivartipadu'],
        'Gannavaram': ['Allapuram', 'Bahubalendrunigudem', 'Buddavaram', 'Chikkavaram', 'Gannavaram', 'Kesarapalli', 'Mustabada', 'Surampalli'],
        'Penamaluru': ['Chodavaram', 'Ganguru', 'Gosala', 'Kanuru', 'Penamaluru', 'Poranki', 'Tadigadapa', 'Vanukuru', 'Yanamalakuduru'],
        'Vuyyuru': ['Akunuru', 'Bollapadu', 'Chinamuthevi', 'Gandarajupuram', 'Kadavakollu', 'Kalavapamula', 'Peda Ogirala', 'Vuyyuru'],
        'Avanigadda': ['Aswaraopalem', 'Avanigadda', 'Chiruvolu', 'Edlanka', 'Modumudi', 'Puligadda', 'Vekanuru'],
        'Kankipadu': ['Davuluru', 'Edupugallu', 'Godavarru', 'Kankipadu', 'Kolavennu', 'Madduru', 'Prodduturu', 'Punadipadu', 'Uppaluru']
      },
      'Tirupati': {
        'Tirupati Urban': ['Akkarampalli', 'Alipiri', 'Korlagunta', 'Mangalam', 'MR Palli', 'Settipalli', 'Tirupati'],
        'Tirupati Rural': ['Avilala', 'Cherlopalli', 'Daminedu', 'Padmavathi Puram', 'Peruru', 'Pudipatla', 'Thanapalle', 'Tiruchanoor'],
        'Chandragiri': ['Agarala', 'Bhimavaram', 'Chandragiri', 'Dornakambala', 'Ithepalli', 'Kotala', 'Narasapuram', 'Rangampeta'],
        'Srikalahasti': ['Ammavaripalle', 'Chukkalanidigallu', 'Kovanur', 'Madibaka', 'Pallam', 'Panagal', 'Srikalahasti', 'Uranduru'],
        'Gudur': ['Chillakuru', 'Chennur', 'Gudur', 'Kommaneturu', 'Mekanuru', 'Nellaturu', 'Vinduru'],
        'Sullurpeta': ['Degalapalem', 'Gopalapuram', 'Kadaluru', 'Koridi', 'Mannar Poluru', 'Sullurpeta', 'Uggumudi']
      },
      'Chittoor': {
        'Chittoor': ['Anagallu', 'Chittoor', 'Diguva Masapalli', 'Greamspet', 'Kattamanchi', 'Muraripattu', 'Thimmasamudram'],
        'Palamaner': ['Baipalle', 'Gundugallu', 'Jagamarla', 'Kolamasanapalle', 'Moram', 'Palamaner', 'Pengaragunta'],
        'Kuppam': ['Adavibuduguru', 'Chinnakurabalapalle', 'Gudupalle', 'Kangundi', 'Kuppam', 'Noolkunta', 'Vasanadu'],
        'Nagari': ['Ekambarakuppam', 'Keelapattu', 'Mudipalle', 'Nagari', 'Nindra', 'Satravada', 'Therani'],
        'Punganur': ['Aralagadda', 'Chandramakulapalle', 'Eathuru', 'Magarala', 'Punganur', 'Rayalapuram', 'Vanamaladinne']
      },
      'Visakhapatnam': {
        'Bheemunipatnam': ['Annavaram', 'Bheemunipatnam', 'Chippada', 'Kapuluppada', 'Mangamaripeta', 'Nidigattu', 'Tagarapuvalasa'],
        'Visakhapatnam Rural': ['Chinna Gadili', 'Endada', 'Kommadi', 'Madhurawada', 'Paradesipalem', 'Pothinamallayyapalem', 'Rushikonda'],
        'Seethammadhara': ['Akkayyapalem', 'HB Colony', 'Kancharapalem', 'Maddilapalem', 'MVP Colony', 'Seethammadhara'],
        'Gajuwaka': ['Aganampudi', 'Chintalagraharam', 'Gajuwaka', 'Kanithi', 'Kurmannapalem', 'Pedagantyada', 'Vadlapudi'],
        'Anandapuram': ['Anandapuram', 'Gambheeram', 'Gidijala', 'Gottipalli', 'Kolavanipalem', 'Tarluvada', 'Vellanki'],
        'Pendurthi': ['Chintala Agraharam', 'Gopalapatnam', 'Juttuada', 'Pendurthi', 'Pulaganipalem', 'Sujathanagar', 'Vepagunta']
      },
      'Anakapalli': {
        'Anakapalli': ['Anakapalli', 'Bhatlapudi', 'Gavarapalem', 'Kunchangi', 'Maredupudi', 'Seethanagaram', 'Thummapala'],
        'Narsipatnam': ['Balighattam', 'Chettupalli', 'Duggada', 'Gabbada', 'Narsipatnam', 'Pedaboddepalli', 'Vemulapudi'],
        'Yelamanchili': ['Erravaram', 'Kokkirapalli', 'Pedauppalam', 'Pulaparthi', 'Regupalem', 'Somannapalem', 'Yelamanchili'],
        'Chodavaram': ['Ankupalem', 'Chodavaram', 'Gajapathinagaram', 'Gandhavaram', 'Lakkavaram', 'Venkannapalem']
      },
      'Kakinada': {
        'Kakinada Urban': ['Bhanugudi', 'Gandhinagar', 'Jagannaickpur', 'Kakinada', 'Ramanayyapeta', 'Sarpavaram', 'Turangi'],
        'Kakinada Rural': ['Achampeta', 'Indrapalem', 'Kovvada', 'Madhavapatnam', 'Nemam', 'Penuguduru', 'Repuru', 'Thimmapuram'],
        'Peddapuram': ['Chandramampalli', 'Divili', 'G. Ragampeta', 'J. Thimmapuram', 'Kandrakota', 'Peddapuram', 'Rayabhupalapatnam'],
        'Pithapuram': ['Bhimavaram', 'Chitrada', 'Fakiruddinpalem', 'Gokivada', 'Kandrada', 'Madhavapuram', 'Pithapuram', 'Virava'],
        'Tuni': ['Chepuru', 'D. Polavaram', 'K.O. Mallavaram', 'Kottakuru', 'S. Annavaram', 'Tetagunta', 'Tuni']
      },
      'East Godavari': {
        'Rajahmundry Urban': ['Danavaipeta', 'Dowleswaram', 'Innespeta', 'Katheru', 'Morampudi', 'Rajahmundry', 'Tilak Road'],
        'Rajahmundry Rural': ['Bommuru', 'Diwancheruvu', 'Hukumpeta', 'Kadiam', 'Kolamuru', 'Pidimgoyyi', 'Rajavolu', 'Vemagiri'],
        'Kovvur': ['Chagallu', 'Dharmavaram', 'Dommeru', 'Kovvur', 'Kumaradevam', 'Madduru', 'Pasivedala', 'Vadapalli'],
        'Nidadavole': ['Atreyapuram', 'D. Muppavaram', 'Kalavacherla', 'Nidadavole', 'Purushothapalli', 'Samisragudem', 'Tadimalla'],
        'Anaparthy': ['Anaparthy', 'Duppalapudi', 'Kopavaram', 'Kutukuluru', 'Mahendrawada', 'Pedaparthi', 'Polamuru', 'Ramavaram']
      },
      'West Godavari': {
        'Bhimavaram': ['Annavaram', 'Bhimavaram', 'Chinamiram', 'Dirusumarru', 'Gollavanitippa', 'Gunupudi', 'Losari', 'Rayalam', 'Veeravasaram'],
        'Tadepalligudem': ['Arulla', 'Jaggannapeta', 'Kadiyadda', 'Kunchanapalli', 'Madhavaram', 'Nawabpalem', 'Pentapadu', 'Tadepalligudem'],
        'Tanuku': ['Duvva', 'Komatipalli', 'Mandapaka', 'Paidiparru', 'Sajjapuram', 'Tanuku', 'Tetali', 'Velpuru'],
        'Narsapuram': ['Chintaparru', 'Kopparru', 'Lakshmaneswaram', 'Madhavayapalem', 'Narsapuram', 'Rustumbada', 'Sitaramapuram'],
        'Palakollu': ['Agarru', 'Chintapalli', 'Dagguluru', 'Lankalakoderu', 'Palakollu', 'Poolapalli', 'Ullamparru']
      },
      'Eluru': {
        'Eluru': ['Chataparru', 'Chodimella', 'Eluru', 'Jalipudi', 'Katlampudi', 'Malkapuram', 'Ponangi', 'Sanivarapupeta', 'Tangellamudi'],
        'Jangareddygudem': ['Chakradevarapalli', 'Devulapalli', 'Gurubhatlagudem', 'Jangareddygudem', 'Lakkavaram', 'Mysanagudem', 'Taduvai'],
        'Nuzvid': ['Annavaram', 'Bapulapadu', 'Digavalli', 'Gollapalli', 'Morsapudi', 'Nuzvid', 'Pothureddipalli', 'Tukkuluru'],
        'Chintalapudi': ['Chintalapudi', 'Erraguntapalli', 'Gopalapuram', 'Lingapalem', 'Pragadavaram', 'Raghavapuram', 'Seethanagaram']
      },
      'Dr. B.R. Ambedkar Konaseema': {
        'Amalapuram': ['Amalapuram', 'Bandarulanka', 'Edarapalli', 'Indupalli', 'Janupalli', 'Nadipudi', 'Peruru', 'Tandavapalli'],
        'Razole': ['Bheemanapalli', 'Chintalapalli', 'Kadali', 'Kunavaram', 'Mamidikuduru', 'Ponnamanda', 'Razole', 'Tatipaka'],
        'Kothapeta': ['Avidi', 'Ganti', 'Khandrika', 'Kothapeta', 'Mandapalli', 'Mummidivaram', 'Palivela', 'Vadapalem'],
        'Mandapeta': ['Dwarapudi', 'Ippanapadu', 'Kesavaram', 'Mandapeta', 'Merlapalem', 'Tapeswaram', 'Yeditha']
      },
      'Kurnool': {
        'Kurnool Urban': ['Budhwarapeta', 'C. Camp', 'Kallur', 'Kurnool', 'Nannur', 'Orvakal', 'Pasupula'],
        'Adoni': ['Adoni', 'Basarakodu', 'Chagi', 'Dhanapuram', 'Isvi', 'Mandagiri', 'Pedda Harivanam'],
        'Yemmiganur': ['Banavasi', 'Divamdinne', 'Gudekal', 'Kadimetla', 'Kotekal', 'Mugathi', 'Yemmiganur'],
        'Pattikonda': ['Chinna Hulti', 'Devanakonda', 'Dudekonda', 'Hossuru', 'Pattikonda', 'Putchakayalamada']
      },
      'Nandyal': {
        'Nandyal': ['Ayyalur', 'Billalapuram', 'Bommala Satram', 'Chapirevula', 'Kanakadri Palli', 'Nandyal', 'Panyam'],
        'Dhone': ['Bethamcherla', 'Chanakondapalle', 'Dhone', 'Gummakonda', 'Kothakota', 'Peapully', 'Udugundla'],
        'Allagadda': ['Allagadda', 'Chagalamarri', 'Chintakunta', 'Gopavaram', 'M. Chintakunta', 'Padakandla', 'Sirivella'],
        'Nandikotkur': ['Alluru', 'Brahmanakotkur', 'Konidyala', 'Malyala', 'Nandikotkur', 'Vaddemanu']
      },
      'Ananthapuramu': {
        'Ananthapuramu': ['Alamuru', 'Ananthapuramu', 'Ayyavaripalli', 'Chiyyedu', 'Kuderu', 'Narayanapuram', 'Raptadu', 'Somuladoddi'],
        'Tadipatri': ['Aluru', 'Bhogasamudram', 'Chukkaluru', 'Jammalamadugu Road', 'Komali', 'Tadipatri', 'Yellanur'],
        'Guntakal': ['Dancherla', 'Guntakal', 'Kasapuram', 'Kongana Palli', 'Nakkanadoddi', 'Thimmancherla'],
        'Rayadurg': ['Avuladatla', 'Chadam', 'Konganapalle', 'Mallepalle', 'Rayadurg', 'Veparalla']
      },
      'Sri Sathya Sai': {
        'Puttaparthi': ['Brahmanapalli', 'Enumulapalli', 'Kothacheruvu', 'Nallamada', 'Pedapalli', 'Puttaparthi'],
        'Hindupur': ['Basavanapalli', 'Chowluru', 'Devarapalli', 'Gollapuram', 'Hindupur', 'Kirikera', 'Lepakshi'],
        'Kadiri': ['Batrepalli', 'Chippalamadugu', 'Kadiri', 'Kummaravandlapalli', 'Mudigubba', 'Patnam'],
        'Dharmavaram': ['Bathalapalli', 'Darsinamala', 'Dharmavaram', 'Gotluru', 'Kunuthuru', 'Pothukunta', 'Regatipalli']
      },
      'Y.S.R.': {
        'Kadapa': ['Chinnachowk', 'Chintakommadinne', 'Guduru', 'Kadapa', 'Kondayapalli', 'Palempalli', 'Ukkayapalli'],
        'Proddatur': ['Bollavaram', 'Chowduru', 'Dorasani Palli', 'Kalluru', 'Modameedipalli', 'Proddatur', 'Rameswaram'],
        'Pulivendula': ['Brahmanapalli', 'Chintala Jutturu', 'Kachivaripalli', 'Kanampalli', 'Nallapureddipalli', 'Pulivendula'],
        'Jammalamadugu': ['Danavulapadu', 'Devagudi', 'Dommaranandyala', 'Gudemcheruvu', 'Jammalamadugu', 'Moragudi']
      },
      'Annamayya': {
        'Rayachoti': ['Abbavaram', 'Botlacheruvu', 'Chinnamandem', 'Diguva Abbavaram', 'Masapeta', 'Rayachoti'],
        'Madanapalle': ['Angallu', 'Bandameeda Kammapalle', 'Basinikonda', 'Chippili', 'Kollabylu', 'Madanapalle', 'Pothapolu'],
        'Rajampet': ['Ayyavaripalli', 'Boya Palli', 'Mannuru', 'Poli', 'Pullampeta', 'Rajampet', 'Tallapaka'],
        'Pileru': ['Bodumalluvaripalle', 'Dodipalle', 'Jandrapeta', 'Kavalipalle', 'Pileru', 'Regallu', 'Talapula']
      },
      'Sri Potti Sriramulu Nellore': {
        'Nellore Urban': ['Dargamitta', 'Magunta Layout', 'Muthukur Gate', 'Nellore', 'Podalakur Road', 'Stonehousepet', 'Vedayapalem'],
        'Nellore Rural': ['Akkacheruvupadu', 'Allipuram', 'Ambapuram', 'Buja Buja Nellore', 'Gundlapalem', 'Kakupalli', 'Pottepalem'],
        'Kavali': ['Allimadugu', 'Anemadugu', 'Chalamcherla', 'Gouravaram', 'Kavali', 'Maddurupadu', 'Musunuru', 'Rudrakota'],
        'Kandukur': ['Anandapuram', 'Dondapadu', 'Jillelamudi', 'Kandukur', 'Kovurupalli', 'Machavaram', 'Oguru', 'Palukuru'],
        'Atmakur': ['Anamasamudrampeta', 'Atmakur', 'Batrepalli', 'Karimpet', 'Mahimaluru', 'Nellepalli', 'Vasili'],
        'Kovur': ['Gangavaram', 'Inamadugu', 'Kovur', 'Leguntapadu', 'Modegunta', 'Padugupadu', 'Veguru']
      },
      'Srikakulam': {
        'Srikakulam': ['Arasavalli', 'Balaga', 'Gudem', 'Kallepalli', 'Killipalem', 'Ragolu', 'Srikakulam'],
        'Amadalavalasa': ['Amadalavalasa', 'Cheedivalasa', 'Dusi', 'Jaggusastrulupeta', 'Kalivaram', 'Thimmapuram'],
        'Palasa': ['Brahmanatarla', 'Kasibugga', 'Lothuru', 'Narsipuram', 'Palasa', 'Rentikota', 'Tarlakota'],
        'Tekkali': ['Chintamani', 'Gudem', 'Meghavaram', 'Narsingapalli', 'Ravivalasa', 'Tekkali']
      },
      'Vizianagaram': {
        'Vizianagaram': ['Dharmapuri', 'Gunkalam', 'Jonnada', 'Korukonda', 'Kukkalmetta', 'Pinavemali', 'Vizianagaram'],
        'Bobbili': ['Alajangi', 'Bobbili', 'Chintada', 'Gollapalli', 'Komatipalli', 'Mallampeta', 'Pakki'],
        'Cheepurupalli': ['Anjaneyapuram', 'Cheepurupalli', 'Gollalamulagam', 'Karlam', 'Purrevaripalem', 'Sivaram']
      },
      'Parvathipuram Manyam': {
        'Parvathipuram': ['Addapusila', 'Balagudaba', 'Dokiseela', 'Gopala Puram', 'Parvathipuram', 'Sangamvalasa'],
        'Salur': ['Bangaaramma Peta', 'Dandigam', 'Gummadidigam', 'Makkuva', 'Pachipenta', 'Salur'],
        'Palakonda': ['Annavaram', 'Bhasuru', 'Chintada', 'Gopalapuram', 'Palakonda', 'Tumarada']
      },
      'Alluri Sitharama Raju': {
        'Paderu': ['Chintapalli', 'G. Madugula', 'Hukumpeta', 'Kinchumanda', 'Minumuluru', 'Paderu', 'Vanjangi'],
        'Araku Valley': ['Araku', 'Baski', 'Chompi', 'Dumbriguda', 'Kothavalasa', 'Padmapuram', 'Sunkarametta'],
        'Rampachodavaram': ['Addateegala', 'Chintalapudi', 'Devipatnam', 'Gokavaram', 'Maredumilli', 'Rampachodavaram']
      }
    },
    'Telangana': {
      'Hyderabad': {
        'Secunderabad': ['Alwal', 'Begumpet', 'Bolarum', 'Marredpally', 'Secunderabad', 'Tirumalagiri'],
        'Khairatabad': ['Ameerpet', 'Banjara Hills', 'Erragadda', 'Jubilee Hills', 'Khairatabad', 'Panjagutta', 'Somajiguda'],
        'Charminar': ['Bahadurpura', 'Chandrayangutta', 'Charminar', 'Falaknuma', 'Madannapet', 'Shalibanda'],
        'Nampally': ['Abids', 'Asif Nagar', 'Himayatnagar', 'Koti', 'Mehdipatnam', 'Nampally'],
        'Amberpet': ['Amberpet', 'Bagh Amberpet', 'Golnaka', 'Kachiguda', 'Musheerabad', 'Nallakunta']
      },
      'Rangareddy': {
        'Rajendranagar': ['Attapur', 'Budvel', 'Hyderguda', 'Katedan', 'Mailardevpally', 'Rajendranagar'],
        'Serilingampally': ['Chandanagar', 'Gachibowli', 'Kondapur', 'Madhapur', 'Miyapur', 'Serilingampally'],
        'Shamshabad': ['Bahadurpura', 'Kothur', 'Mamidpally', 'Narkhoda', 'Palmakula', 'Shamshabad'],
        'Ibrahimpatnam': ['Adibatla', 'Bongloor', 'Ibrahimpatnam', 'Mangalpally', 'Turkayamjal', 'Yacharam']
      },
      'Medchal-Malkajgiri': {
        'Kukatpally': ['Balanagar', 'KPHB Colony', 'Kukatpally', 'Moosapet', 'Pragathi Nagar'],
        'Malkajgiri': ['Anandbagh', 'Malkajgiri', 'Moula Ali', 'Neredmet', 'Safilguda'],
        'Uppal': ['Boduppal', 'Habsiguda', 'Nacharam', 'Peerzadiguda', 'Uppal'],
        'Quthbullapur': ['Bachupally', 'Dundigal', 'Gajularamaram', 'Jeedimetla', 'Kompally', 'Quthbullapur']
      },
      'Warangal': {
        'Warangal': ['Deshaipet', 'Enumamula', 'Fort Warangal', 'Girmajipet', 'Kothawada', 'Mamnoor', 'Warangal'],
        'Narsampet': ['Banjipet', 'Madannapet', 'Narsampet', 'Nekkonda', 'Sarwapur'],
        'Wardhannapet': ['Dammannapet', 'Illanda', 'Kadavendi', 'Parvathagiri', 'Wardhannapet']
      },
      'Karimnagar': {
        'Karimnagar': ['Alugunur', 'Bommakal', 'Chinthakunta', 'Karimnagar', 'Kothapalli', 'Reakurthi'],
        'Huzurabad': ['Bornapalli', 'Chelpur', 'Huzurabad', 'Jammikunta', 'Singapur']
      },
      'Khammam': {
        'Khammam Urban': ['Khanapuram Haveli', 'Khammam', 'Mamillagudem', 'Mustafa Nagar', 'Rotary Nagar'],
        'Madhira': ['Atkur', 'Chintakani', 'Dendukur', 'Madhira', 'Wyra'],
        'Sathupalli': ['Ayyagaripeta', 'Kalluru', 'Penuballi', 'Sathupalli', 'Vemsoor']
      },
      'Nalgonda': {
        'Nalgonda': ['Anantharam', 'Chandur', 'Kanagal', 'Nalgonda', 'Panagal', 'Tipparthi'],
        'Miryalaguda': ['Alagadapa', 'Dameracherla', 'Kistapuram', 'Miryalaguda', 'Vemulapally']
      }
    },
    'Tamil Nadu': {
      'Chennai': {
        'Ambattur': ['Ambattur', 'Korattur', 'Mogappair', 'Padi', 'Patravakkam'],
        'Guindy': ['Adyar', 'Alandur', 'Guindy', 'Saidapet', 'Velachery'],
        'Mylapore': ['Alwarpet', 'Mandaveli', 'Mylapore', 'Royapettah', 'Santhome'],
        'Perambur': ['Ayanavaram', 'Kolathur', 'Perambur', 'Tondiarpet', 'Vyasarpadi']
      },
      'Coimbatore': {
        'Coimbatore North': ['Kalapatti', 'Kavundampalayam', 'Saravanampatti', 'Thudiyalur', 'Vellakinar'],
        'Coimbatore South': ['Ganapathy', 'Peelamedu', 'Podanur', 'Singanallur', 'Ukkadam'],
        'Pollachi': ['Anaimalai', 'Kinathukadavu', 'Negamam', 'Pollachi', 'Zamin Uthukuli']
      }
    },
    'Karnataka': {
      'Bengaluru Urban': {
        'Bengaluru North': ['Hebbal', 'Jalahalli', 'Mathikere', 'Peenya', 'Yelahanka'],
        'Bengaluru South': ['Bannerghatta', 'BTM Layout', 'Jayanagar', 'JP Nagar', 'Kengeri'],
        'Bengaluru East': ['KR Puram', 'Mahadevapura', 'Marathahalli', 'Varthur', 'Whitefield'],
        'Anekal': ['Anekal', 'Attibele', 'Bommasandra', 'Chandapura', 'Jigani', 'Sarjapur']
      },
      'Mysuru': {
        'Mysuru': ['Bogadi', 'Chamundipuram', 'Hinkal', 'Kuvempunagar', 'Mysuru'],
        'Nanjangud': ['Badanavalu', 'Chikkayyana Chatra', 'Hullahalli', 'Nanjangud', 'Suttur']
      }
    }
  };

  function normalizeGeoKey(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/\./g, '')
      .replace(/[^a-z0-9]+/g, '');
  }

  function makeFpsShopLabel(shopCodeNumber, villageName, suffix) {
    const cleanVillage = String(villageName || 'Main').trim();
    const padded = String(shopCodeNumber).padStart(3, '0');
    const tag = suffix ? `${cleanVillage} ${suffix}` : `${cleanVillage} Main`;
    return `FPS-${padded} • ${tag} Fair Price Shop`;
  }

  function buildMandalVillageMap(mandalMap) {
    const result = {};
    let counter = 101;
    Object.keys(mandalMap).forEach((mandalName) => {
      const villages = Array.isArray(mandalMap[mandalName]) ? mandalMap[mandalName] : [];
      result[mandalName] = {};
      villages.forEach((villageName, idx) => {
        const shops = [makeFpsShopLabel(counter++, villageName, idx === 0 ? 'Bazar' : 'Main')];
        if (idx === 0 || idx % 3 === 0) {
          shops.push(makeFpsShopLabel(counter++, villageName, 'Colony Unit'));
        }
        result[mandalName][villageName] = shops;
      });
    });
    return result;
  }

  function buildFallbackDistrictMandals(districtName) {
    const cleanDist = String(districtName || 'District').trim();
    const divisions = [
      {
        mandal: `${cleanDist} Town Mandal`,
        villages: [`${cleanDist} Main Bazar`, `${cleanDist} Market Yard`, `${cleanDist} Station Ward`]
      },
      {
        mandal: `${cleanDist} Rural Mandal`,
        villages: [`${cleanDist} North Panchayat`, `${cleanDist} South Panchayat`, `${cleanDist} Colony`]
      },
      {
        mandal: `${cleanDist} East Mandal`,
        villages: ['Ramapuram', 'Lakshmipuram', 'Gopalapuram']
      },
      {
        mandal: `${cleanDist} West Mandal`,
        villages: ['Srinagar Colony', 'Kothapalle', 'Venkatapuram']
      }
    ];
    const map = {};
    let counter = 201;
    divisions.forEach((entry) => {
      map[entry.mandal] = {};
      entry.villages.forEach((villageName, idx) => {
        const shops = [makeFpsShopLabel(counter++, villageName, idx === 0 ? 'Center' : 'Ward')];
        map[entry.mandal][villageName] = shops;
      });
    });
    return map;
  }

  function findDistrictCatalog(stateName, districtName) {
    const stateNorm = normalizeGeoKey(stateName);
    const distNorm = normalizeGeoKey(districtName);

    let matchedStateObj = REAL_MANDALS_AND_VILLAGES[stateName] || null;
    if (!matchedStateObj) {
      for (const sKey of Object.keys(REAL_MANDALS_AND_VILLAGES)) {
        if (normalizeGeoKey(sKey) === stateNorm) {
          matchedStateObj = REAL_MANDALS_AND_VILLAGES[sKey];
          break;
        }
      }
    }
    if (!matchedStateObj) return null;

    if (matchedStateObj[districtName]) {
      return buildMandalVillageMap(matchedStateObj[districtName]);
    }

    const aliases = {
      kadapa: 'ysr',
      ysrkadapa: 'ysr',
      anantapur: 'ananthapuramu',
      spsrnellore: 'sripottisriramulunellore',
      nellore: 'sripottisriramulunellore',
      konaseema: 'drbrambedkarkonaseema'
    };
    const lookupNorm = aliases[distNorm] || distNorm;

    for (const dKey of Object.keys(matchedStateObj)) {
      const candidateNorm = normalizeGeoKey(dKey);
      if (candidateNorm === lookupNorm || candidateNorm === distNorm) {
        return buildMandalVillageMap(matchedStateObj[dKey]);
      }
    }
    return null;
  }

  function buildFullGeoTree(stateDistricts, customEntries) {
    const tree = {};
    if (!stateDistricts || typeof stateDistricts !== 'object') return tree;

    Object.keys(stateDistricts).forEach((stateName) => {
      tree[stateName] = {};
      const districts = Array.isArray(stateDistricts[stateName]) ? stateDistricts[stateName] : [];
      districts.forEach((distName) => {
        const realCatalog = findDistrictCatalog(stateName, distName);
        tree[stateName][distName] = realCatalog || buildFallbackDistrictMandals(distName);
      });
    });

    if (Array.isArray(customEntries)) {
      customEntries.forEach((entry) => {
        if (!entry || !entry.state || !entry.district || !entry.mandal || !entry.village || !entry.shop) return;
        if (!tree[entry.state]) tree[entry.state] = {};
        if (!tree[entry.state][entry.district]) tree[entry.state][entry.district] = {};
        if (!tree[entry.state][entry.district][entry.mandal]) tree[entry.state][entry.district][entry.mandal] = {};
        if (!tree[entry.state][entry.district][entry.mandal][entry.village]) {
          tree[entry.state][entry.district][entry.mandal][entry.village] = [];
        }
        const shopList = tree[entry.state][entry.district][entry.mandal][entry.village];
        if (entry.replaceShop) {
          const replaceIdx = shopList.indexOf(entry.replaceShop);
          if (replaceIdx !== -1) {
            shopList[replaceIdx] = entry.shop;
            return;
          }
        }
        if (!shopList.includes(entry.shop)) {
          shopList.push(entry.shop);
        }
      });
    }

    return tree;
  }

  globalScope.GOV_GEO_CATALOG = {
    REAL_MANDALS_AND_VILLAGES,
    buildFullGeoTree,
    normalizeGeoKey
  };
})(typeof window !== 'undefined' ? window : globalThis);
