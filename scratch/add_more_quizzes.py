import json
import random

with open('src/data/quizzes.json', 'r', encoding='utf-8') as f:
    existing = json.load(f)

new_questions = [
    # OPAJ - Nationalité
    {"question": "Comment acquiert-on la nationalité ivoirienne par le mariage ?", "options": ["Automatiquement", "En faisant l'option au moment du mariage ou après 2 ans", "Après 10 ans de mariage", "Par décision du juge"], "answer": 1, "explanation": "La femme étrangère peut acquérir la nationalité en faisant l'option au moment du mariage. L'homme étranger doit attendre au moins 2 ans.", "category": "OPAJ", "chapter": "Nationalité"},
    {"question": "Qu'est-ce que la naturalisation ?", "options": ["La nationalité obtenue à la naissance", "L'acquisition de la nationalité par décret après enquête", "Le droit du sol", "La double nationalité"], "answer": 1, "explanation": "La naturalisation ivoirienne est accordée par décret après enquête. Il faut avoir sa résidence habituelle en CI.", "category": "OPAJ", "chapter": "Nationalité"},
    {"question": "Qu'est-ce que la réintégration dans la nationalité ?", "options": ["Obtenir une nouvelle nationalité", "Récupérer la nationalité qu'on avait auparavant", "Renoncer à sa nationalité", "Changer de nom"], "answer": 1, "explanation": "La réintégration permet à une personne qui a eu auparavant la qualité d'ivoirien de retrouver sa nationalité.", "category": "OPAJ", "chapter": "Nationalité"},
    
    # OPAJ - Souveraineté
    {"question": "Qu'est-ce que la souveraineté ?", "options": ["Le droit de vote", "Le pouvoir de décision dans un État", "La liberté d'expression", "Le pouvoir militaire"], "answer": 1, "explanation": "La souveraineté est le pouvoir de décision dans un État. Elle émane du divin dans une théocratie et du peuple dans une démocratie.", "category": "OPAJ", "chapter": "Organisation Politique"},
    {"question": "Quels sont les deux caractères de la souveraineté ?", "options": ["Légitime et coercitif", "Absolu et limité", "National et international", "Civil et militaire"], "answer": 0, "explanation": "La souveraineté doit avoir un caractère légitime (reconnue par les gouvernés) et coercitif (capable de contraindre).", "category": "OPAJ", "chapter": "Organisation Politique"},
    
    # OPAJ - Confédération vs Fédération
    {"question": "Quelle est la différence entre confédération et fédération ?", "options": ["Ce sont la même chose", "Dans la confédération les États gardent leur souveraineté, dans la fédération non", "La fédération est plus petite", "La confédération n'a pas de constitution"], "answer": 1, "explanation": "Dans une confédération, les États conservent leur souveraineté internationale. Dans une fédération, ils renoncent à leur souveraineté au profit de l'État fédéral.", "category": "OPAJ", "chapter": "Organisation Politique"},
    {"question": "Quel est un exemple historique de confédération ?", "options": ["Les USA actuels", "La Confédération de Sénégambie", "L'Union Européenne", "Le Nigéria"], "answer": 1, "explanation": "La Confédération de Sénégambie (1982) et la Confédération des États du Sahel (AES) sont des exemples.", "category": "OPAJ", "chapter": "Organisation Politique"},
    
    # OPAJ - Régime parlementaire
    {"question": "Dans un régime parlementaire, qui conduit la politique de la Nation ?", "options": ["Le Président", "Le Premier Ministre", "Le Parlement", "Le Conseil Constitutionnel"], "answer": 1, "explanation": "Dans le régime parlementaire, c'est le Premier Ministre, désigné dans la majorité parlementaire, qui conduit la politique de la Nation.", "category": "OPAJ", "chapter": "Organisation Politique"},
    {"question": "Qu'est-ce que la motion de censure ?", "options": ["Un vote de confiance", "Un moyen pour le Parlement de renverser le Gouvernement", "Un discours du Président", "Un projet de loi"], "answer": 1, "explanation": "La motion de censure est un moyen d'action du Parlement qui peut renverser le Gouvernement dans un régime parlementaire.", "category": "OPAJ", "chapter": "Organisation Politique"},
    
    # OPAJ - Pouvoirs du Président
    {"question": "Le Président de la République est le garant de quoi ?", "options": ["Du budget national", "De l'indépendance nationale et de l'intégrité du territoire", "Du commerce international", "De l'éducation nationale"], "answer": 1, "explanation": "Le Président est le garant de l'indépendance nationale, de l'intégrité du territoire et du respect des traités.", "category": "OPAJ", "chapter": "Organisation Politique"},
    {"question": "Le Président peut-il légiférer par ordonnance ?", "options": ["Non, jamais", "Oui, selon l'article 106 de la Constitution", "Seulement en temps de guerre", "Seulement avec l'accord du Sénat"], "answer": 1, "explanation": "Selon l'article 106, le Président peut légiférer par ordonnance.", "category": "OPAJ", "chapter": "Organisation Politique"},
    {"question": "Que signifie le droit de grâce du Président ?", "options": ["Le droit de dissoudre le Parlement", "Le droit de réduire ou supprimer une peine", "Le droit de nommer des ministres", "Le droit de déclarer la guerre"], "answer": 1, "explanation": "Le droit de grâce permet au Président de réduire ou de supprimer la peine d'un condamné.", "category": "OPAJ", "chapter": "Organisation Politique"},
    
    # OPAJ - Parlement
    {"question": "Comment les députés sont-ils élus ?", "options": ["Au suffrage universel indirect", "Au suffrage universel direct, scrutin majoritaire à un tour", "Par nomination du Président", "Par tirage au sort"], "answer": 1, "explanation": "Les députés sont élus au suffrage universel direct et au scrutin majoritaire à un tour, pour 5 ans.", "category": "OPAJ", "chapter": "Organisation Politique"},
    {"question": "Qui sont les deux tiers des sénateurs élus ?", "options": ["Au suffrage universel direct", "Au suffrage universel indirect", "Par le Président", "Par les maires"], "answer": 1, "explanation": "Les sénateurs sont élus, pour deux tiers, au suffrage universel indirect. Un tiers est désigné par le Président.", "category": "OPAJ", "chapter": "Organisation Politique"},
    {"question": "Qu'est-ce que le Congrès en CI ?", "options": ["Une réunion de parti politique", "La réunion des deux chambres du Parlement", "Une session du Sénat seul", "Une assemblée des maires"], "answer": 1, "explanation": "Le Congrès est la réunion des deux chambres du Parlement (Assemblée Nationale + Sénat).", "category": "OPAJ", "chapter": "Organisation Politique"},
    {"question": "Combien de commissions permanentes compte l'Assemblée Nationale ?", "options": ["4", "5", "6", "8"], "answer": 2, "explanation": "L'Assemblée Nationale dispose de 6 commissions permanentes.", "category": "OPAJ", "chapter": "Organisation Politique"},
    
    # OPAJ - Lois
    {"question": "Qu'est-ce que la loi de finances (budget) ?", "options": ["Une loi sur les impôts uniquement", "Le texte qui prévoit les dépenses et recettes de l'État pour l'année", "Une loi sur le commerce", "Une loi sur les salaires"], "answer": 1, "explanation": "La loi de finances (budget) est le texte qui prévoit les dépenses et les recettes de l'État pour l'année à venir.", "category": "OPAJ", "chapter": "Organisation Politique"},
    {"question": "Qu'est-ce que la publication d'une loi ?", "options": ["L'annonce à la télévision", "L'impression dans le Journal Officiel", "La lecture au Parlement", "L'envoi aux mairies"], "answer": 1, "explanation": "La publication est l'acte matériel d'exécution de la promulgation. Elle consiste à imprimer le texte au Journal Officiel.", "category": "OPAJ", "chapter": "Organisation Politique"},
    
    # OPAJ - Administration
    {"question": "Qu'est-ce que la déconcentration ?", "options": ["Le transfert de pouvoirs aux collectivités", "Le transfert de pouvoirs à des agents de l'État sur le territoire", "La suppression des préfets", "La création de nouvelles régions"], "answer": 1, "explanation": "La déconcentration consiste à confier des pouvoirs de décision à des agents de l'État répartis sur le territoire, sous l'autorité du pouvoir central.", "category": "OPAJ", "chapter": "Organisation Administrative"},
    {"question": "Quelle est la différence entre déconcentration et décentralisation ?", "options": ["Ce sont la même chose", "La déconcentration donne le pouvoir à des agents de l'État, la décentralisation à des entités autonomes", "La décentralisation est militaire", "La déconcentration est plus récente"], "answer": 1, "explanation": "La déconcentration transfère le pouvoir à des agents de l'État (préfets). La décentralisation l'octroie à des entités autonomes (communes, régions).", "category": "OPAJ", "chapter": "Organisation Administrative"},
    {"question": "Qu'est-ce que l'Inspection Générale d'État ?", "options": ["Un tribunal", "Un organe de contrôle rattaché à la Présidence", "Une école militaire", "Un ministère"], "answer": 1, "explanation": "L'Inspection Générale d'État est un organe de contrôle rattaché à la Présidence de la République.", "category": "OPAJ", "chapter": "Organisation Administrative"},
    {"question": "Qu'est-ce que le district autonome en CI ?", "options": ["Un département classique", "Une entité territoriale hybride", "Une région militaire", "Un quartier d'Abidjan"], "answer": 1, "explanation": "Le district autonome est une entité territoriale hybride, à mi-chemin entre déconcentration et décentralisation.", "category": "OPAJ", "chapter": "Organisation Administrative"},
    
    # OPAJ - Judiciaire
    {"question": "Qu'est-ce que le principe de la gratuité de la justice ?", "options": ["Les avocats sont gratuits", "Les juges ne sont pas payés par les parties", "Les tribunaux sont ouverts gratuitement", "Il n'y a pas de frais de justice"], "answer": 1, "explanation": "Le principe de gratuité signifie que les magistrats ne sont pas rémunérés par les parties mais par l'État.", "category": "OPAJ", "chapter": "Organisation Judiciaire"},
    {"question": "Qu'est-ce que le parquet ?", "options": ["Le sol du tribunal", "L'ensemble des magistrats qui représentent le ministère public", "Le bureau du juge", "La salle d'audience"], "answer": 1, "explanation": "Le parquet (ministère public) est l'ensemble des magistrats chargés de défendre les intérêts de la société.", "category": "OPAJ", "chapter": "Organisation Judiciaire"},
    {"question": "Qu'est-ce que la CCJA ?", "options": ["La Cour de Cassation de Justice d'Abidjan", "La Cour Commune de Justice et d'Arbitrage", "Le Conseil Constitutionnel de Justice Administrative", "La Commission de Contrôle Judiciaire d'Afrique"], "answer": 1, "explanation": "La CCJA est la Cour Commune de Justice et d'Arbitrage, une juridiction de l'espace OHADA.", "category": "OPAJ", "chapter": "Organisation Judiciaire"},
    {"question": "Qu'est-ce que la Haute Cour de Justice ?", "options": ["Le tribunal pour les crimes de sang", "La juridiction compétente pour juger le Président et les membres du Gouvernement", "Le tribunal de commerce", "La cour d'appel suprême"], "answer": 1, "explanation": "La Haute Cour de Justice est compétente pour juger le Président de la République et les membres du Gouvernement pour des faits de haute trahison.", "category": "OPAJ", "chapter": "Organisation Judiciaire"},
    
    # OPAJ - Organisations internationales
    {"question": "Qu'est-ce que le Conseil de l'Entente ?", "options": ["Un tribunal international", "Une organisation regroupant CI, Burkina, Niger, Bénin, Togo", "Un syndicat africain", "Une ONG humanitaire"], "answer": 1, "explanation": "Le Conseil de l'Entente regroupe la Côte d'Ivoire, le Burkina Faso, le Niger, le Bénin et le Togo.", "category": "OPAJ", "chapter": "Organisations Internationales"},
    {"question": "Qu'est-ce que l'Union Africaine (UA) ?", "options": ["Une union monétaire", "L'organisation continentale qui regroupe tous les États africains", "Un accord commercial", "Une alliance militaire"], "answer": 1, "explanation": "L'Union Africaine (UA) est l'organisation continentale qui regroupe l'ensemble des États du continent africain.", "category": "OPAJ", "chapter": "Organisations Internationales"},
    
    # FRANÇAIS - Plus de questions
    {"question": "Choisissez : 'Elle prend ___ fourchette.'", "options": ["sa", "ça", "çà", "s'a"], "answer": 0, "explanation": "'Sa' est un déterminant possessif suivi d'un nom. On peut le remplacer par 'notre'.", "category": "Français", "chapter": "Homophones grammaticaux"},
    {"question": "Choisissez : 'Les épinards, je déteste ___.'", "options": ["sa", "ça", "çà", "s'a"], "answer": 1, "explanation": "'Ça' est un pronom démonstratif. On peut le remplacer par 'cela'.", "category": "Français", "chapter": "Homophones grammaticaux"},
    {"question": "Choisissez : 'Il ___ en va sans se presser.'", "options": ["s'en", "sans", "sens", "sent"], "answer": 0, "explanation": "'S'en' = pronom personnel + pronom 'en' devant un verbe conjugué. On peut remplacer par 'je m'en'.", "category": "Français", "chapter": "Homophones grammaticaux"},
    {"question": "Choisissez : 'Il est ___ argent.'", "options": ["s'en", "sans", "sens", "sent"], "answer": 1, "explanation": "'Sans' est une préposition de sens négatif suivie d'un nom ou infinitif.", "category": "Français", "chapter": "Homophones grammaticaux"},
    {"question": "Choisissez : '___ but ! ___ chance !'", "options": ["Quel / Quelle", "Qu'elle / Qu'el", "Quels / Quelles", "Qu'el / Qu'elle"], "answer": 0, "explanation": "'Quel' est un déterminant exclamatif masculin, 'Quelle' est le féminin. Ils s'accordent avec le nom.", "category": "Français", "chapter": "Homophones grammaticaux"},
    {"question": "Choisissez : '___ citoyen doit respecter la loi.'", "options": ["Tout", "Tous", "Toute", "Toutes"], "answer": 0, "explanation": "'Tout' est un adjectif indéfini masculin singulier devant un nom masculin singulier.", "category": "Français", "chapter": "Homophones grammaticaux"},
    {"question": "Choisissez : 'J'aime bien ___ mais il est trop ___.'", "options": ["mais / mes / mets", "mes / mets / mais", "mets / mais / mes", "mais / mets / mes"], "answer": 0, "explanation": "'Mais' = conjonction d'opposition. 'Mes' = possessif pluriel. 'Mets' = plat/nourriture.", "category": "Français", "chapter": "Homophones grammaticaux"},
    
    # FRANÇAIS - Accord de l'attribut
    {"question": "Choisissez : 'Juliette semblait ___.'", "options": ["furieux", "furieuse", "furieuses", "furieus"], "answer": 1, "explanation": "L'attribut du sujet s'accorde avec le sujet. Juliette = féminin singulier → furieuse.", "category": "Français", "chapter": "Accord de l'attribut"},
    {"question": "Avec quels verbes l'attribut du sujet s'accorde-t-il ?", "options": ["Les verbes d'action", "Les verbes d'état (être, sembler, devenir, rester...)", "Les verbes transitifs", "Tous les verbes"], "answer": 1, "explanation": "Ce sont les verbes d'état qui entraînent l'attribut du sujet : être, avoir l'air, sembler, devenir, rester, demeurer.", "category": "Français", "chapter": "Accord de l'attribut"},
    
    # FRANÇAIS - Participe passé avancé
    {"question": "Choisissez : 'Elles se sont ___ des mains.'", "options": ["lavé", "lavées", "lavés", "lavée"], "answer": 0, "explanation": "Le COD 'les mains' est placé après le verbe, donc le participe passé ne s'accorde pas : lavé.", "category": "Français", "chapter": "Participe passé"},
    {"question": "Choisissez : 'Elles se sont ___ ce matin.'", "options": ["lavé", "lavée", "lavées", "lavés"], "answer": 2, "explanation": "Ici 'se' est COD (elles ont lavé qui ? se = elles-mêmes). Le COD est avant → accord : lavées.", "category": "Français", "chapter": "Participe passé"},
    {"question": "Comment distinguer l'infinitif en -er du participe passé en -é ?", "options": ["C'est la même chose", "Remplacer par un verbe du 3e groupe (finir/fini)", "Par la couleur du mot", "Par la position dans la phrase"], "answer": 1, "explanation": "En remplaçant par un verbe en -ir, on voit immédiatement s'il faut l'infinitif ou le participe passé.", "category": "Français", "chapter": "Participe passé"},
    
    # FRANÇAIS - Connecteurs logiques
    {"question": "Qu'est-ce qu'un connecteur logique ?", "options": ["Un câble informatique", "Un mot ou expression qui relie des idées dans un texte", "Un signe de ponctuation", "Un adverbe de lieu"], "answer": 1, "explanation": "Les connecteurs logiques sont des mots ou expressions qui organisent le discours en reliant les idées entre elles.", "category": "Français", "chapter": "Connecteurs logiques"},
    
    # FRANÇAIS - Voix active/passive
    {"question": "Transformez à la voix passive : 'Le chat mange la souris.'", "options": ["La souris mange le chat.", "La souris est mangée par le chat.", "La souris a été mangée.", "Le chat est mangé."], "answer": 1, "explanation": "À la voix passive, le COD devient sujet, le verbe se conjugue avec être + participe passé, et le sujet devient complément d'agent.", "category": "Français", "chapter": "Voix active et passive"},
    
    # FRANÇAIS - Conditionnel
    {"question": "Comment forme-t-on le conditionnel présent ?", "options": ["Radical du futur + terminaisons de l'imparfait", "Radical du présent + terminaisons du futur", "Auxiliaire + participe passé", "Radical de l'infinitif + -ant"], "answer": 0, "explanation": "Le conditionnel présent = radical du futur simple + terminaisons de l'imparfait (-ais, -ais, -ait, -ions, -iez, -aient).", "category": "Français", "chapter": "Conjugaison"},
    
    # FRANÇAIS - Verbe et constructions
    {"question": "Qu'est-ce qu'un verbe transitif direct ?", "options": ["Un verbe sans complément", "Un verbe suivi d'un COD", "Un verbe suivi d'un COI", "Un verbe d'état"], "answer": 1, "explanation": "Un verbe transitif direct est un verbe qui se construit avec un complément d'objet direct (COD).", "category": "Français", "chapter": "Constructions du verbe"},
    {"question": "Qu'est-ce qu'un verbe intransitif ?", "options": ["Un verbe qui a un COD", "Un verbe qui a un COI", "Un verbe qui n'admet pas de complément d'objet", "Un verbe pronominal"], "answer": 2, "explanation": "Un verbe intransitif est un verbe qui n'admet pas de complément d'objet (ex: dormir, partir, mourir).", "category": "Français", "chapter": "Constructions du verbe"},
    
    # FRANÇAIS - Paronymes
    {"question": "Quelle est la différence entre 'émigrer' et 'immigrer' ?", "options": ["Ce sont des synonymes", "Émigrer = quitter son pays, Immigrer = entrer dans un pays", "Émigrer = entrer dans un pays, Immigrer = quitter son pays", "Aucune différence"], "answer": 1, "explanation": "Émigrer signifie quitter son pays. Immigrer signifie entrer dans un nouveau pays pour s'y établir.", "category": "Français", "chapter": "Sens des mots"},
    {"question": "Quelle est la différence entre 'infecter' et 'infester' ?", "options": ["Ce sont des synonymes", "Infecter = contaminer, Infester = envahir", "Infecter = envahir, Infester = contaminer", "Aucune différence"], "answer": 1, "explanation": "Infecter signifie contaminer (une plaie infectée). Infester signifie envahir (un lieu infesté de rats). Ce sont des paronymes.", "category": "Français", "chapter": "Sens des mots"},
]

existing.extend(new_questions)
random.shuffle(existing)

with open('src/data/quizzes.json', 'w', encoding='utf-8') as f:
    json.dump(existing, f, indent=2, ensure_ascii=False)

print(f"Total: {len(existing)} questions ({sum(1 for q in existing if q['category']=='OPAJ')} OPAJ + {sum(1 for q in existing if q['category']=='Français')} Français)")
