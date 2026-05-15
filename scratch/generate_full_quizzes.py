import json
import random

def generate():
    questions = []

    # ===== OPAJ QUESTIONS =====
    
    # Chapitre I - Organisation Politique
    questions.extend([
        {
            "question": "Quels sont les trois éléments constitutifs de l'État ?",
            "options": ["Le territoire, la population, le pouvoir politique", "Le gouvernement, l'armée, la justice", "Le président, le parlement, les tribunaux", "La constitution, les lois, les décrets"],
            "answer": 0,
            "explanation": "L'existence de l'État implique la réunion de trois éléments : le territoire, la population et le pouvoir politique.",
            "category": "OPAJ",
            "chapter": "Organisation Politique"
        },
        {
            "question": "Quelle est la forme de l'État de Côte d'Ivoire ?",
            "options": ["État fédéral", "État unitaire", "Confédération", "Monarchie constitutionnelle"],
            "answer": 1,
            "explanation": "La Côte d'Ivoire est un État de type unitaire.",
            "category": "OPAJ",
            "chapter": "Organisation Politique"
        },
        {
            "question": "Le régime politique ivoirien est basé sur quel type de séparation des pouvoirs ?",
            "options": ["Séparation souple (régime parlementaire)", "Séparation rigide (régime présidentiel)", "Confusion des pouvoirs", "Régime mixte"],
            "answer": 1,
            "explanation": "Le constituant ivoirien a choisi le système de séparation rigide des pouvoirs ou régime Présidentiel.",
            "category": "OPAJ",
            "chapter": "Organisation Politique"
        },
        {
            "question": "Pour combien d'années le Président de la République est-il élu ?",
            "options": ["4 ans", "5 ans", "6 ans", "7 ans"],
            "answer": 1,
            "explanation": "Le Président de la République est élu pour cinq ans au suffrage universel direct.",
            "category": "OPAJ",
            "chapter": "Organisation Politique"
        },
        {
            "question": "Combien de fois le Président de la République est-il rééligible ?",
            "options": ["Indéfiniment", "Deux fois", "Une seule fois", "Trois fois"],
            "answer": 2,
            "explanation": "Il n'est rééligible qu'une fois.",
            "category": "OPAJ",
            "chapter": "Organisation Politique"
        },
        {
            "question": "Quel est l'âge minimum pour être candidat à la présidence ?",
            "options": ["25 ans", "30 ans", "35 ans", "40 ans"],
            "answer": 2,
            "explanation": "Le candidat doit être âgé de trente-cinq ans au moins.",
            "category": "OPAJ",
            "chapter": "Organisation Politique"
        },
        {
            "question": "Qui détient exclusivement le pouvoir exécutif en Côte d'Ivoire ?",
            "options": ["Le Premier Ministre", "Le Président de la République", "Le Conseil des Ministres", "Le Vice-Président"],
            "answer": 1,
            "explanation": "Aux termes de l'article 63 de la Constitution de 2016, le Président de la République est le détenteur exclusif du pouvoir exécutif.",
            "category": "OPAJ",
            "chapter": "Organisation Politique"
        },
        {
            "question": "En cas de vacance de la Présidence, qui devient Président de plein droit ?",
            "options": ["Le Premier Ministre", "Le Président de l'Assemblée Nationale", "Le Vice-Président de la République", "Le Président du Sénat"],
            "answer": 2,
            "explanation": "En cas de vacance, le Vice-Président de la République devient, de plein droit, Président de la République.",
            "category": "OPAJ",
            "chapter": "Organisation Politique"
        },
        {
            "question": "Qui nomme le Premier Ministre en Côte d'Ivoire ?",
            "options": ["L'Assemblée Nationale", "Le Sénat", "Le Président de la République", "Le Conseil Constitutionnel"],
            "answer": 2,
            "explanation": "Le Président de la République nomme le Premier Ministre, Chef du Gouvernement.",
            "category": "OPAJ",
            "chapter": "Organisation Politique"
        },
        {
            "question": "Quelle est la différence entre le Conseil de Gouvernement et le Conseil des Ministres ?",
            "options": ["Il n'y a aucune différence", "Le Conseil de Gouvernement est présidé par le PM, le Conseil des Ministres par le PR", "Le Conseil des Ministres est présidé par le PM", "Le Conseil de Gouvernement n'existe pas"],
            "answer": 1,
            "explanation": "Le Conseil de Gouvernement est présidé par le Premier Ministre. Le Conseil des Ministres est présidé par le Président de la République.",
            "category": "OPAJ",
            "chapter": "Organisation Politique"
        },
        {
            "question": "De combien de chambres est composé le Parlement ivoirien ?",
            "options": ["Une seule (monocaméral)", "Deux (bicaméral)", "Trois", "Quatre"],
            "answer": 1,
            "explanation": "Le Parlement est composé de deux chambres : l'Assemblée Nationale (255 députés) et le Sénat (99 membres).",
            "category": "OPAJ",
            "chapter": "Organisation Politique"
        },
        {
            "question": "Combien de députés compte l'Assemblée Nationale ?",
            "options": ["200", "225", "255", "300"],
            "answer": 2,
            "explanation": "L'Assemblée Nationale compte 255 députés.",
            "category": "OPAJ",
            "chapter": "Organisation Politique"
        },
        {
            "question": "Combien de membres compte le Sénat ivoirien ?",
            "options": ["66", "80", "99", "120"],
            "answer": 2,
            "explanation": "Le Sénat comprend 99 membres dont 66 élus et 33 nommés par le Président de la République.",
            "category": "OPAJ",
            "chapter": "Organisation Politique"
        },
        {
            "question": "Où siège le Sénat ivoirien ?",
            "options": ["Abidjan", "Yamoussoukro", "Bouaké", "Grand-Bassam"],
            "answer": 1,
            "explanation": "Le Sénat siège à Yamoussoukro.",
            "category": "OPAJ",
            "chapter": "Organisation Politique"
        },
        {
            "question": "Qu'est-ce que le mandat impératif ?",
            "options": ["Un mandat qui oblige l'élu à suivre les directives de ses électeurs", "Un mandat de 5 ans renouvelable", "Un mandat donné par le Président", "Un mandat d'arrêt"],
            "answer": 0,
            "explanation": "Le mandat impératif oblige les élus à respecter les directives de leurs électeurs. En Côte d'Ivoire, tout mandat impératif est nul.",
            "category": "OPAJ",
            "chapter": "Organisation Politique"
        },
        {
            "question": "Quel est le nombre minimum de membres pour former un groupe parlementaire ?",
            "options": ["5", "8", "10", "15"],
            "answer": 1,
            "explanation": "Un groupe ne peut être reconnu que s'il réunit au moins huit (8) membres.",
            "category": "OPAJ",
            "chapter": "Organisation Politique"
        },
        {
            "question": "Qu'est-ce que le couvre-feu ?",
            "options": ["L'interdiction de sortir la nuit", "La limitation de la liberté d'aller et de venir à des heures et lieux précis", "La fermeture des frontières", "L'interdiction de manifester"],
            "answer": 1,
            "explanation": "Le couvre-feu consiste à limiter la liberté d'aller et de venir des citoyens à des heures et à des lieux précis.",
            "category": "OPAJ",
            "chapter": "Organisation Politique"
        },
        {
            "question": "Quand est décrété l'état de siège ?",
            "options": ["En cas de catastrophe naturelle", "En cas de guerre ou de conflit armé", "En cas d'élections", "En cas de grève générale"],
            "answer": 1,
            "explanation": "L'état de siège est décrété en cas de guerre ou de conflit armé et consiste à accroître les pouvoirs de l'autorité militaire.",
            "category": "OPAJ",
            "chapter": "Organisation Politique"
        },
        {
            "question": "La promulgation d'une loi doit se faire dans quel délai après la transmission ?",
            "options": ["15 jours", "30 jours", "45 jours", "60 jours"],
            "answer": 1,
            "explanation": "Le Président assure la promulgation des lois dans les trente jours qui suivent la transmission de la loi définitivement adoptée.",
            "category": "OPAJ",
            "chapter": "Organisation Politique"
        },
        {
            "question": "Qu'est-ce qu'une loi organique ?",
            "options": ["Une loi relative au budget de l'État", "Une loi qui précise l'organisation des Institutions prévues par la Constitution", "Une loi qui régit la vie sociale en général", "Une loi relative aux impôts"],
            "answer": 1,
            "explanation": "Les lois organiques précisent ou complètent les dispositions relatives à l'organisation ou au fonctionnement des Institutions prévues par la Constitution.",
            "category": "OPAJ",
            "chapter": "Organisation Politique"
        },

        # Chapitre II - Organisation Administrative
        {
            "question": "Qu'est-ce que la centralisation administrative ?",
            "options": ["Toutes les décisions sont prises par le pouvoir central", "Le pouvoir est partagé entre plusieurs entités", "Les communes gèrent leurs propres affaires", "Les régions ont leur propre constitution"],
            "answer": 0,
            "explanation": "Dans l'État unitaire centralisé, les décisions sont prises à partir de la capitale par le pouvoir central.",
            "category": "OPAJ",
            "chapter": "Organisation Administrative"
        },
        {
            "question": "Qu'est-ce que la décentralisation ?",
            "options": ["Le transfert de pouvoirs du central vers les entités locales autonomes", "La concentration de tous les pouvoirs au centre", "La suppression des collectivités", "Le transfert de pouvoirs à l'armée"],
            "answer": 0,
            "explanation": "La décentralisation consiste à octroyer l'autonomie de gestion à des entités créées par le pouvoir central.",
            "category": "OPAJ",
            "chapter": "Organisation Administrative"
        },

        # Chapitre III - Organisation Judiciaire
        {
            "question": "Quel est le principe du double degré de juridiction ?",
            "options": ["On peut juger deux fois la même affaire", "Un justiciable peut faire appel devant une juridiction supérieure", "Il existe deux types de tribunaux", "Le juge peut rendre deux décisions"],
            "answer": 1,
            "explanation": "Le principe du double degré de juridiction signifie qu'un justiciable peut faire réexaminer son affaire par une juridiction supérieure (cour d'appel).",
            "category": "OPAJ",
            "chapter": "Organisation Judiciaire"
        },
        {
            "question": "Quelle institution vérifie la constitutionnalité des lois ?",
            "options": ["La Cour Suprême", "Le Conseil d'État", "Le Conseil Constitutionnel", "La Haute Cour de Justice"],
            "answer": 2,
            "explanation": "Le Conseil Constitutionnel contrôle la conformité des lois à la Constitution.",
            "category": "OPAJ",
            "chapter": "Organisation Judiciaire"
        },
        {
            "question": "Qu'est-ce que le principe de collégialité en justice ?",
            "options": ["Le juge est seul à décider", "Plusieurs juges délibèrent ensemble pour rendre une décision", "Les avocats participent au jugement", "Le public vote pour la décision"],
            "answer": 1,
            "explanation": "Le principe de collégialité signifie que les décisions de justice sont rendues par plusieurs magistrats délibérant ensemble.",
            "category": "OPAJ",
            "chapter": "Organisation Judiciaire"
        },
        {
            "question": "Qui sont les magistrats du siège ?",
            "options": ["Les procureurs", "Les juges qui rendent les décisions", "Les avocats", "Les greffiers"],
            "answer": 1,
            "explanation": "Les magistrats du siège sont les juges qui tranchent les litiges et rendent les décisions de justice.",
            "category": "OPAJ",
            "chapter": "Organisation Judiciaire"
        },
        {
            "question": "Quels sont les auxiliaires permanents de justice ?",
            "options": ["Les policiers, gendarmes, militaires", "Les avocats, notaires, huissiers de justice", "Les experts, commissaires-priseurs", "Les journalistes, médiateurs"],
            "answer": 1,
            "explanation": "Les auxiliaires permanents de justice sont les avocats, les notaires et les huissiers de justice.",
            "category": "OPAJ",
            "chapter": "Organisation Judiciaire"
        },

        # Chapitre IV - Autres Institutions
        {
            "question": "Quel est le rôle du Médiateur de la République ?",
            "options": ["Juger les crimes", "Recevoir les réclamations des citoyens contre l'administration", "Diriger le gouvernement", "Commander l'armée"],
            "answer": 1,
            "explanation": "Le Médiateur de la République reçoit les réclamations des citoyens concernant le fonctionnement de l'administration.",
            "category": "OPAJ",
            "chapter": "Autres Institutions"
        },
        {
            "question": "Qu'est-ce que la CEDEAO ?",
            "options": ["Une juridiction internationale", "Une communauté économique des États de l'Afrique de l'Ouest", "Un parti politique", "Une organisation humanitaire"],
            "answer": 1,
            "explanation": "La CEDEAO est la Communauté Économique des États de l'Afrique de l'Ouest.",
            "category": "OPAJ",
            "chapter": "Organisations Internationales"
        },
        {
            "question": "Que signifie l'UEMOA ?",
            "options": ["Union Européenne des Marchés Ouverts d'Afrique", "Union Économique et Monétaire Ouest-Africaine", "Union des États Modernes d'Afrique", "Union Éducative et Médicale Ouest-Africaine"],
            "answer": 1,
            "explanation": "L'UEMOA signifie Union Économique et Monétaire Ouest-Africaine.",
            "category": "OPAJ",
            "chapter": "Organisations Internationales"
        },

        # ===== FRANÇAIS - QUESTIONS =====
        
        # Orthographe lexicale
        {
            "question": "Lequel est un homonyme de 'Maire' ?",
            "options": ["Mère", "Mure", "Mire", "Mare"],
            "answer": 0,
            "explanation": "Maire (autorité), Mère (génitrice) et Mer (océan) sont des homonymes.",
            "category": "Français",
            "chapter": "Homonymes"
        },
        {
            "question": "Quelle est la différence entre un synonyme et un antonyme ?",
            "options": ["Un synonyme a le même sens, un antonyme a le sens contraire", "Ce sont la même chose", "Un synonyme est un verbe, un antonyme est un nom", "Un antonyme a le même sens"],
            "answer": 0,
            "explanation": "Les synonymes sont des mots de même sens (ex: exécuter/réaliser). Les antonymes sont de sens contraire (ex: grand/petit).",
            "category": "Français",
            "chapter": "Sens des mots"
        },
        {
            "question": "Quel est le pluriel correct de 'un pneu' ?",
            "options": ["des pneux", "des pneus", "des pneues", "des pneut"],
            "answer": 1,
            "explanation": "Les noms en -eu prennent un -x au pluriel, SAUF bleu et pneu qui prennent un -s.",
            "category": "Français",
            "chapter": "Pluriel"
        },
        {
            "question": "Quels noms en -ou prennent un -x au pluriel ?",
            "options": ["Tous les noms en -ou", "Bijou, caillou, chou, genou, hibou, joujou, pou", "Aucun nom en -ou", "Seulement bijou et caillou"],
            "answer": 1,
            "explanation": "Sept noms en -ou prennent un -x au pluriel : bijou, caillou, chou, genou, hibou, joujou, pou.",
            "category": "Français",
            "chapter": "Pluriel"
        },
        {
            "question": "Quel est le pluriel de 'un cheval' ?",
            "options": ["des chevals", "des chevaux", "des chevales", "des cheveux"],
            "answer": 1,
            "explanation": "Les noms en -al forment leur pluriel en -aux, sauf bal, carnaval, chacal, festival, récital, régal.",
            "category": "Français",
            "chapter": "Pluriel"
        },
        {
            "question": "Quel est le pluriel de 'un bail' ?",
            "options": ["des bails", "des bailes", "des baux", "des bailx"],
            "answer": 2,
            "explanation": "Certains noms en -ail forment leur pluriel en -aux : bail/baux, corail/coraux, émail/émaux, travail/travaux, vitrail/vitraux.",
            "category": "Français",
            "chapter": "Pluriel"
        },
        {
            "question": "Comment s'accorde 'des robes bleu marine' ?",
            "options": ["des robes bleues marines", "des robes bleu marine", "des robes bleue marine", "des robes bleus marines"],
            "answer": 1,
            "explanation": "Les adjectifs de couleur composés (bleu marine, vert olive, rouge tomate) sont invariables.",
            "category": "Français",
            "chapter": "Adjectifs de couleur"
        },
        {
            "question": "Comment s'écrit l'adverbe dérivé de 'violent' ?",
            "options": ["violamment", "violemment", "violentement", "violament"],
            "answer": 1,
            "explanation": "Les adjectifs terminés par -ent forment leur adverbe en -emment (violent → violemment).",
            "category": "Français",
            "chapter": "Adverbes"
        },
        {
            "question": "Comment s'écrit l'adverbe dérivé de 'méchant' ?",
            "options": ["méchamment", "méchamement", "méchantement", "méchament"],
            "answer": 0,
            "explanation": "Les adjectifs terminés par -ant forment leur adverbe en -amment (méchant → méchamment).",
            "category": "Français",
            "chapter": "Adverbes"
        },

        # Homophones grammaticaux
        {
            "question": "Choisissez : 'Il ___ endormi dès notre retour.'",
            "options": ["c'est", "s'est", "ces", "ses"],
            "answer": 1,
            "explanation": "S'est appartient à la 3ème personne du singulier d'un verbe pronominal au passé composé (s'endormir).",
            "category": "Français",
            "chapter": "Homophones grammaticaux"
        },
        {
            "question": "Choisissez : '___ informations sont données sous toute réserve.'",
            "options": ["Ses", "Ces", "C'est", "S'est"],
            "answer": 1,
            "explanation": "'Ces' est un déterminant démonstratif pluriel. On peut le remplacer par 'ce' ou 'cette' au singulier.",
            "category": "Français",
            "chapter": "Homophones grammaticaux"
        },
        {
            "question": "Choisissez : '___ a jamais su la vérité.'",
            "options": ["On", "Ont", "On n'", "Onn"],
            "answer": 2,
            "explanation": "Dans une phrase négative avec 'jamais', on écrit 'on n'' devant un verbe commençant par une voyelle.",
            "category": "Français",
            "chapter": "Homophones grammaticaux"
        },
        {
            "question": "Choisissez : 'Je ne sais pas ___ il arrivera.'",
            "options": ["quant", "qu'en", "quand", "camp"],
            "answer": 2,
            "explanation": "'Quand' est une conjonction qui indique le temps (= à quel moment).",
            "category": "Français",
            "chapter": "Homophones grammaticaux"
        },
        {
            "question": "Choisissez : '___ à moi, je préfère le café.'",
            "options": ["Quand", "Qu'en", "Quant", "Quant'"],
            "answer": 2,
            "explanation": "'Quant' est toujours suivi de 'à' (ou 'aux') et signifie 'en ce qui concerne'.",
            "category": "Français",
            "chapter": "Homophones grammaticaux"
        },

        # Participe passé
        {
            "question": "Quelle est la règle du participe passé employé avec 'être' ?",
            "options": ["Il est toujours invariable", "Il s'accorde avec le sujet", "Il s'accorde avec le COD", "Il s'accorde avec le complément"],
            "answer": 1,
            "explanation": "Le participe passé employé avec être s'accorde en genre et en nombre avec le sujet.",
            "category": "Français",
            "chapter": "Participe passé"
        },
        {
            "question": "Quelle est la règle du participe passé employé avec 'avoir' ?",
            "options": ["Il s'accorde toujours avec le sujet", "Il est toujours invariable", "Il s'accorde avec le COD placé avant le verbe", "Il s'accorde avec le COI"],
            "answer": 2,
            "explanation": "Le participe passé employé avec avoir s'accorde avec le COD si celui-ci est placé avant le verbe.",
            "category": "Français",
            "chapter": "Participe passé"
        },
        {
            "question": "Choisissez la bonne orthographe : 'Les lettres que j'ai ___.'",
            "options": ["écrit", "écrite", "écrites", "écrits"],
            "answer": 2,
            "explanation": "Le COD 'que' (= les lettres, féminin pluriel) est placé avant le verbe, donc le participe s'accorde : écrites.",
            "category": "Français",
            "chapter": "Participe passé"
        },

        # Participe présent vs adjectif verbal
        {
            "question": "Quelle est la différence entre le participe présent et l'adjectif verbal ?",
            "options": ["Aucune différence", "Le participe présent est invariable, l'adjectif verbal s'accorde", "Les deux s'accordent", "Les deux sont invariables"],
            "answer": 1,
            "explanation": "Le participe présent est toujours invariable. L'adjectif verbal s'accorde en genre et en nombre avec le nom.",
            "category": "Français",
            "chapter": "Participe présent"
        },
        {
            "question": "Quelle est la forme correcte : 'Des arguments ___' ?",
            "options": ["convainquants", "convaincants", "convainquant", "convaincant"],
            "answer": 1,
            "explanation": "Ici c'est un adjectif verbal (il qualifie 'arguments'). Le participe présent est 'convainquant' mais l'adjectif verbal est 'convaincant'.",
            "category": "Français",
            "chapter": "Participe présent"
        },

        # Mots composés
        {
            "question": "Quel est le pluriel de 'un timbre-poste' ?",
            "options": ["des timbres-postes", "des timbres-poste", "des timbre-postes", "des timbre-poste"],
            "answer": 1,
            "explanation": "Quand le second nom fonctionne comme complément, il reste invariable : des timbres-poste (= timbres pour la poste).",
            "category": "Français",
            "chapter": "Mots composés"
        },
        {
            "question": "Quel est le pluriel de 'un gratte-ciel' ?",
            "options": ["des gratte-ciels", "des grattes-ciels", "des gratte-ciel", "des grattes-ciel"],
            "answer": 2,
            "explanation": "Le verbe ne varie jamais. 'Ciel' reste invariable car on ne gratte qu'un seul ciel : des gratte-ciel.",
            "category": "Français",
            "chapter": "Mots composés"
        },
    ])

    random.shuffle(questions)
    
    with open('src/data/quizzes.json', 'w', encoding='utf-8') as f:
        json.dump(questions, f, indent=2, ensure_ascii=False)
    print(f"Généré {len(questions)} questions de quiz de haute qualité.")

if __name__ == "__main__":
    generate()
