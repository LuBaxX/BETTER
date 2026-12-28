'use strict';

// La ligne 18. The route picks scenery, never the order of the manuscript.
// A line can have a semantic accent (*) independent of its position in a triplet.
const Roman = (() => {
  const places = [
    {"lieu":"le col","du":"du col","art":"les fanions de la piste","photo":"le col enneigé","calme":"La pente se souvient de vous.","ici":"au col","objet":"la borne rouge","ciel":["Le soleil rase les crêtes.","Un nuage passe sous tes pieds.","Une ombre glisse sur la neige.","Les sapins rosissent.","Le vent couche les herbes."],"lou":["Lou escalade le toit du refuge.","Lou suit la ligne de crête."],"bug":"La montagne clignote.","fix":"Les pics reprennent leur place.","bruit":"Une cloche tinte au loin.","lumiere":"Le refuge allume ses fenêtres."},
    {"lieu":"la forêt","du":"de la forêt","art":"les reflets de la cascade","photo":"la forêt mouillée","calme":"La forêt gagne du terrain.","ici":"dans la forêt","objet":"la souche creuse","ciel":["La forêt ruisselle de lumière.","Une feuille descend en spirale.","La brume traverse les fougères.","Du pollen flotte entre les pins.","La rivière charrie des pétales."],"lou":["Lou se glisse entre les troncs.","Lou remonte la rivière."],"bug":"Les arbres perdent leur écorce.","fix":"Les racines repoussent.","bruit":"Un geai traverse la clairière.","lumiere":"La cascade luit entre les arbres."},
    {"lieu":"le verger","du":"du verger","art":"les fleurs de la cour","photo":"le verger en fleurs","calme":"La place du banc est libre.","ici":"au verger","objet":"la balançoire","ciel":["Le verger devient tout rose.","Une fleur passe devant l’écran.","Une abeille hésite entre deux fleurs.","La brise soulève les pétales.","Le soir colore les pommiers."],"lou":["Lou secoue un cerisier.","Lou marche sur le muret."],"bug":"Les fleurs restent suspendues.","fix":"Les pétales retombent enfin.","bruit":"Une mésange lance trois notes.","lumiere":"La lune apparaît dans les fleurs."},
    {"lieu":"le phare","du":"du phare","art":"les lumières de la côte","photo":"le phare dans la nuit","calme":"Le phare tourne encore.","ici":"près du phare","objet":"la lanterne","ciel":["Le phare balaie les vagues.","Une voile apparaît puis disparaît.","L’écume remplit les creux du roc.","Le vent malmène les mouettes.","La jetée se couvre d’embruns."],"lou":["Lou gagne la pointe du quai.","Lou s’accoude au parapet."],"bug":"Le faisceau se casse en deux.","fix":"La lumière tourne de nouveau.","bruit":"Une bouée grince dans la houle.","lumiere":"La côte s’allume point par point."},
    {"lieu":"la falaise","du":"de la falaise","art":"les ailes des planeurs","photo":"la falaise des planeurs","calme":"La voile frémit au vent.","ici":"sur la falaise","objet":"la manche à air","ciel":["Une aile rouge sort des nuages.","Le ciel se teinte de cuivre.","Les planeurs frôlent le bord.","L’air du soir gonfle les voiles.","Une buse dessine des cercles."],"lou":["Lou déplie son aile jaune.","Lou court au bord du ciel."],"bug":"Les voiles traversent le sol.","fix":"Les ailes reprennent forme.","bruit":"Une rafale fait vibrer l’aile.","lumiere":"Les nuages s’embrasent au loin."},
    {"lieu":"l’atelier","du":"de l’atelier","art":"les plans de la verrière","photo":"l’atelier sous les étoiles","calme":"La verrière étincelle.","ici":"dans l’atelier","objet":"la verrière","ciel":["L’atelier déborde d’étoiles.","Une vis roule sur le parquet.","La poussière danse sous la lampe.","Le ciel traverse la verrière.","Les établis se couvrent de bleu."],"lou":["Lou effleure le grand mobile.","Lou grimpe sur un tabouret."],"bug":"Les murs deviennent transparents.","fix":"Les murs redeviennent opaques.","bruit":"Un ressort roule sous la table.","lumiere":"Les ampoules luisent une à une."},
    {"lieu":"le viaduc","du":"du viaduc","art":"les ombres du viaduc","photo":"le viaduc sous la pluie","calme":"La pierre sèche au soleil.","ici":"sur le viaduc","objet":"la grande arche","ciel":["Un arc-en-ciel enjambe le pont.","L’eau tombe à travers les arches.","Des gouttes perlent sur la pierre.","Une hirondelle frôle le parapet.","La pluie s’écarte un instant."],"lou":["Lou franchit une flaque.","Lou longe le garde-fou."],"bug":"Une arche disparaît.","fix":"La pierre se remet en place.","bruit":"Un train siffle dans la vallée.","lumiere":"Les rails brillent sous la pluie."},
    {"lieu":"la baie","du":"de la baie","art":"les reflets de la baie","photo":"la baie aux miroirs","calme":"Le miroir se reforme.","ici":"dans la baie","objet":"la voûte de pierre","ciel":["Les rochers flottent sur le rose.","Une ride traverse la baie.","Le ciel descend jusqu’au sable.","Un poisson fend le reflet.","La brume ourle les récifs."],"lou":["Lou s’avance sous la voûte.","Lou contourne un rocher."],"bug":"Les reflets ont du retard.","fix":"L’eau retrouve les couleurs du ciel.","bruit":"Une goutte tombe de la voûte.","lumiere":"Le sable prend la couleur du feu."},
    {"lieu":"la passerelle","du":"de la passerelle","art":"les cordes de la passerelle","photo":"la passerelle aux lampions","calme":"La corde est bien tendue.","ici":"sur la passerelle","objet":"la première lanterne","ciel":["Les lanternes montent dans le soir.","La passerelle oscille à peine.","Un lampion frôle les câbles.","Des ombres glissent sous le pont.","Le ciel vire à l’orange."],"lou":["Lou se hisse sur la rambarde.","Lou suit le fil des lanternes."],"bug":"Un câble se tord à l’infini.","fix":"Les cordes se tendent à nouveau.","bruit":"Un nœud craque sous le vent.","lumiere":"Les lampions dérivent ensemble."},
    {"lieu":"la plage","du":"de la plage","art":"les galets de la plage","photo":"la plage au clair de lune","calme":"La mer vous laisse le temps.","ici":"sur la plage","objet":"la barque bleue","ciel":["La mer se retire à peine.","Un croissant flotte sur l’eau.","Le sable prend des teintes d’encre.","La marée entoure un îlot.","Les vagues brillent dans le noir."],"lou":["Lou suit le bord de l’eau.","Lou s’assoit dans la barque."],"bug":"La mer s’arrête en plein vol.","fix":"Les vagues se déroulent enfin.","bruit":"Le bois d’une coque gémit.","lumiere":"Une traînée d’argent fend la mer."},
    {"lieu":"l’observatoire","du":"de l’observatoire","art":"les étoiles de la coupole","photo":"l’observatoire des neiges","calme":"La lunette vise la lune.","ici":"à l’observatoire","objet":"la coupole","ciel":["Une aurore traverse la coupole.","La neige tourbillonne au carreau.","Un trait vert fend la nuit.","La voûte céleste pivote.","Une traîne bleue barre le ciel."],"lou":["Lou ajuste la grande lunette.","Lou tourne la roue de cuivre."],"bug":"Le ciel perd ses étoiles.","fix":"Les étoiles se rallument.","bruit":"Une horloge bat la seconde.","lumiere":"Une comète rase l’horizon."},
    {"lieu":"le grand chêne","du":"du grand chêne","art":"les feuilles du chêne","photo":"le grand chêne doré","calme":"Le chêne bourdonne d’abeilles.","ici":"sous le grand chêne","objet":"la cabane","ciel":["Le chêne perd ses feuilles d’or.","Un gland rebondit sur une marche.","Le blé s’incline sous le vent.","La lumière filtre à travers l’or.","L’été finit au bord du champ."],"lou":["Lou fait le tour du tronc.","Lou entrouvre la cabane."],"bug":"Les branches se dédoublent.","fix":"L’arbre retrouve son feuillage.","bruit":"Un volet claque doucement.","lumiere":"Les feuilles brillent comme du miel."}
  ];
  const book = [
    ["Sur ton écran, {lieu}.","Un message recouvre le ciel.","Lou veut jouer avec toi.","Tu vérifies la date.","Ça fait huit mois","que vous ne vous parlez plus.","Et sous son prénom,","votre jeu.","Tu le croyais effacé."],
    ["Tu cliques avant de réfléchir.","Le ventilateur s’emballe.","{ciel}","Un bonnet jaune","fonce dans {objet}.","Lou n’a jamais su","marcher droit avec les touches.","Elle recule.","Elle recommence."],
    ["Tu reconnais","son salut.","Deux sauts, un tour complet","et une révérence ratée.","Tu poses tes doigts","sur les touches familières","et, seul dans ta chambre,","tu t’inclines aussi.","{bruit}"],
    ["La fenêtre du chat s’ouvre.","« T’as encore les plans ? »","Tu regardes sous ton bureau.","Le carton est toujours là,","coincé derrière ta guitare,","sous les cours de l’an dernier.","{ciel}","Tu réponds que oui.","« Même celui du bus ? »"],
    ["Il faut fouiller un moment.","Les feuilles collent entre elles.","Sur la toute première,","à côté d’une tache ronde,","Lou avait dessiné un bus","qui vous emmènerait partout.","Par la vitre, on voit","{debutPhoto}.","Tu retournes le dessin."],
    ["Au dos, vos deux prénoms.","Tu sais déjà quelle question","elle va te poser.","{lou}","Le silence dure assez longtemps","pour que tu entendes","ta montre.","« Pourquoi t’as retiré","*mon nom du jeu ? »"],
    ["Tu pourrais","parler du concours,","de cette case minuscule","où écrire un seul prénom.","Tu t’entends encore expliquer","que c’était juste provisoire.","{ciel}","Le concours est fini","depuis huit mois."],
    ["Tu effaces ta réponse.","« J’aimais bien quand les gens","*pensaient que j’avais tout fait. »","Le curseur jaune s’immobilise.","Tu attends qu’elle se déconnecte.","{bruit}","« Je sais. »","Puis une seconde ligne arrive.","« Ouvre le générique. »"],
    ["Tu rouvres le vieux menu.","Les lettres montent lentement","sur une image {du}.","Ton prénom passe tout seul","au milieu de l’écran.","C’est beaucoup plus long","que dans ton souvenir.","Tu cliques dessus.","Lou te regarde faire."],
    ["« Attends,","écris dessous","ce qu’on a fait chacun. »","Les décors.","Tu retrouves dans le dossier","{art},","les ombres, la pluie,","les petits bruits de pas.","Tout est signé Lou."],
    ["La liste dépasse du cadre.","Alors","tu agrandis la fenêtre.","Un peu plus.","Encore un peu.","{lumiere}","« Et tes trucs à toi ? »","Tu avais presque oublié","que Lou écrivait encore."],
    ["Tu ajoutes les déplacements,","la lumière et les sauvegardes.","Elle glisse une ligne","sous ton prénom.","« Les nuits à réparer","mes arbres volants. »","Tu ris.","Sur la carte {du},","les racines pointent au ciel."],
    ["« Pardon, Lou.","J’aurais dû le dire","aussi devant les autres. »","{lou}","Tu attrapes ton téléphone.","La photo du concours","est toujours sur le groupe.","Tu l’ouvres et tu écris","qui a dessiné le monde."],
    ["Ton message part.","{bruit}","Tu retournes le téléphone","pour ne pas voir les réponses.","Dans le jeu, Lou déplace","un vieux panneau d’arrêt.","« Viens voir.","Y a encore le truc","derrière la plaque. »"],
    ["Dessous,","tu déchiffres quelques mots.","« Ligne 18 • Deux places »","Tu te rappelles le trajet","que vous faisiez après l’école","sur la banquette du fond.","{ciel}","C’est là que vous aviez","inventé tout le reste."],
    ["Le vrai bus dépassait","toujours votre arrêt","quand le bouton rouge coinçait.","Lou tirait sur ta manche","et vous finissiez à pied,","les chaussures pleines d’eau,","en imaginant des villes","où les bus pouvaient nager.","{lumiere}"],
    ["« Tu te souviens du jour","où j’ai pris mon vélo ? »","Il faisait un froid terrible.","Tu l’avais vue passer","depuis la vitre embuée.","{ciel}","Tu lui avais gardé","la place.","Puis le bus était parti."],
    ["« Je voulais que tu descendes.","J’avais vu les résultats","du concours sur mon téléphone. »","Un silence.","Tu repenses à cette place vide,","à ton sac posé dessus","tous les matins de novembre.","Tu ne lui avais jamais dit","pourquoi tu le laissais là."],
    ["Tu écris","« J’espérais","*que tu remonterais. »","Elle ne répond pas tout de suite.","{ciel}","Une petite roue apparaît","à côté du panneau,","puis une seconde,","puis un grand rectangle jaune."],
    ["Tu retrouves ta règle","au fond du carton.","Lou a lancé le partage","de son écran.","Ses traits sont plus sûrs","que dans le vieux cahier.","{bruit}","Elle te laisse le clavier","pour faire tourner les roues."],
    ["Le bus démarre de travers.","{bug}","Tu corriges un signe","dans la vitesse des roues.","{fix}","Lou active son micro.","Un souffle.","« T’as toujours autant de mal","avec la gauche. »"],
    ["Sa voix a changé.","Un peu plus grave, peut-être.","Tu règles ton casque","comme si le problème","venait de là.","{lou}","Un bruit sec.","Du ruban qu’on arrache.","« Qu’est-ce que tu fais ? »"],
    ["Elle hésite.","« Mes cartons. »","Tu regardes celui sous ton bureau.","*« Je déménage vendredi.","Le 18 passe pas là-bas.","Je voulais voir une fois","le bus qu’on avait dessiné","rouler pour de vrai. »","{ciel}"],
    ["Il reste quatre soirs.","Tu poses le dessin","contre le bord de l’écran.","« Jusqu’où tu veux aller ? »","Lou fait glisser sa souris","au-delà du dernier arrêt,","au-delà {du}.","« Là. »","Le papier s’arrête avant."],
    ["Il faut une autre feuille.","Tu prends celle d’un contrôle raté","et tu la retournes.","Lou cherche du ruban.","{bruit}","Vos deux chambres sont","à trois rues de distance.","Vos bureaux,","à un trait de crayon."],
    ["Vous raccordez les deux dessins.","Un bout {du}","dépasse sur ta feuille.","« J’ai une idée.","Si nos bus savent nager,","ils peuvent bien rouler","sur ce qu’on dessine","au fur et à mesure. »","Elle trace une courbe."],
    ["Tu écris","trois lignes","pour que le bus suive","la pointe de son crayon.","Lou dessine un grand huit.","Le moteur monte dans les aigus.","{bug}","Le bus revient au départ","avec les roues en l’air."],
    ["Vous passez presque une heure","à chercher ce qui cloche.","Tout se redresse enfin.","Puis Lou te demande","de laisser la tête en bas","le petit sapin en plastique","accroché au rétroviseur.","« Pour qu’on se rappelle. »","Tu enregistres la partie."],
    ["À la fin de la soirée,","tu passes une dernière fois","devant {objet}.","{ciel}","Une fenêtre s’allume en bas.","Le groupe du concours","a répondu à ton message.","Tu inspires et tu cliques.","Il y a douze réponses."],
    ["Tu lis les trois premières","sans bien comprendre.","On a retrouvé la vidéo","de la remise des prix.","Sur l’écran géant,","tu reconnais {debutObjet}.","« Alors ? »","Lou attend de savoir","ce qu’ils ont écrit."],
    ["« Ils veulent","te parler. »","Lou te demande de patienter.","À travers son micro,","tu entends sa mère l’appeler,","une porte qui se ferme,","puis sa voix tout près.","« D’accord. Demain.","Tu resteras avec moi ? »"],
    ["Le lendemain, tu te connectes","avec dix minutes d’avance.","{ciel}","Tu avais préparé un discours.","Lou t’envoie un message","depuis la salle d’attente.","« Laisse-moi commencer. »","Tu replies ta feuille","et tu ouvres le salon."],
    ["Elle raconte le vieux bus,","le concours et le vélo.","Personne ne l’interrompt.","Tu entends ses doigts","tapoter sur son bureau,","exactement comme autrefois","sur la vitre de la ligne 18.","Un souffle.","Puis elle prononce ton prénom."],
    ["Tu ouvres la bouche.","Tu la refermes.","Tu regardes ta feuille","pliée en deux.","À quoi bon tout ça ?","*« C’est moi qui ai retiré","son nom.","Je savais ce que je faisais.","C’est à moi de le remettre. »"],
    ["Un carré gris s’éclaire.","« Et ça, Lou ?","C’est toi qui l’as fait ? »","Tu reconnais la voix de Sami,","celui du premier rang","qui empruntait tes crayons","et les rendait tout mâchés.","Il a une question","sur la couleur des ombres."],
    ["Lou agrandit {art}.","Elle montre comment elle fait.","Chez Sami, un crayon","court déjà sur une feuille.","Puis d’autres carrés s’éclairent.","Au moment de partir,","quelqu’un demande si le bus","peut s’arrêter à l’école.","Lou te regarde à travers l’écran."],
    ["« Faudrait déjà trouver","comment il s’arrête. »","Tout le monde rit, toi aussi.","Le salon se vide.","Vous restez là tous les deux,","à écouter les petits clics","des autres qui s’en vont.","{bruit}","« Je peux te dire un truc ? »"],
    ["« L’autre soir, j’avais prévu","de prendre mes dessins","et de partir avec.","J’avais préparé un dossier","pour tout ranger et après… »","Sa phrase se perd.","Tu laisses","le silence prendre la place","que tu remplissais d’habitude."],
    ["« Après,","t’as fait","*cette révérence débile. »","Ton personnage tourne sur lui-même.","Lou éclate de rire.","Tu entends ce petit hoquet","qui précède ses larmes.","Vous attendez ensemble","que ça passe."],
    ["Plus tard, elle t’envoie","une photo de sa chambre.","Sur le parquet presque vide,","le soleil découpe un carré.","Dans le coin en bas,","un rectangle de papier jaune","dépasse d’un carton de livres.","« Tu sais ce que c’est ? »","Tu agrandis la photo."],
    ["C’est un vrai ticket de bus.","Deux trous dans un coin,","un pli au milieu.","Il date du premier mercredi","où vous avez eu le droit","de rentrer sans vos parents.","Au dos il y a un plan,","tout petit.","Deux rues et une flèche."],
    ["Tu connais cette flèche.","Elle pointe vers la boulangerie","où vous coupiez un chausson","en deux","en mesurant la compote.","{ciel}","Lou propose de scanner le ticket","pour en faire le billet","de votre premier passager."],
    ["« Et si","on invitait","ceux de la ligne 18 ? »","Tu revois les écouteurs de Sami,","le manteau de la dame","qui tricotait même debout,","et le conducteur du mercredi","qui connaissait vos prénoms.","Tu cherches son nom à lui."],
    ["Il faut appeler le dépôt.","La sonnerie dure trois siècles.","« Bonjour,","je cherche le conducteur","de la ligne du collège,","celui qui chantait faux","dans le micro du bus. »","La dame au téléphone rit.","« Ah, vous cherchez Marcel. »"],
    ["Elle prend ton numéro","pour le lui transmettre.","{calme}","Tu essaies de te rappeler","si tu l’as déjà remercié","d’avoir attendu sous la pluie","quand il te voyait courir","avec ton sac mal fermé","et tes feuilles au vent."],
    ["Le jour suivant, au goûter,","un appel vous interrompt.","« Alors,","il paraît que vous cherchez","un chauffeur pour vendredi ? »","Tu mets le haut-parleur.","Lou sourit.","Marcel veut savoir","si le bus a des rétros."],
    ["Tu le guides","pour installer le jeu.","Tu patientes pendant qu’il cherche","la touche pour avancer.","{ciel}","*Une casquette bleue apparaît","enfin.","Elle marche vers vous","à tout petits pas."],
    ["« J’ai un petit souci,","les enfants. »","Sa casquette passe en courant","derrière {objet}.","« J’ai bien trouvé l’accélérateur.","Pour le reste… »","Lou rattrape le conducteur","et tu te promets de finir","le bouton rouge avant vendredi."],
    ["Le jeudi, tu rentres à pied.","À chaque arrêt de la ligne,","tu t’accroupis pour photographier","les noms, les horaires,","la peinture qui s’écaille.","Tu voudrais que demain soir","Lou reconnaisse tout du trajet,","même les miettes","coincées sous la banquette."],
    ["Tu lui envoies tes photos.","Elle répond par un dessin.","C’est bien votre arrêt.","Le toit,","les initiales sous le banc","et deux enfants de face.","À l’endroit de leurs visages,","elle a laissé","deux petits ronds blancs."],
    ["« On met","nos têtes","de maintenant ou d’avant ? »","Tu remontes vos anciennes photos.","Sur une, tes dents de devant","ont la taille de dominos.","Lou porte un bonnet jaune","et un air très sérieux.","Elle tient le carton du goûter."],
    ["« Celle-là, s’il te plaît. »","Elle découpe vos deux visages.","{ciel}","Sur le banc de pixels,","ces deux gamins attendent","le prochain départ de la ligne 18.","Tu passes plusieurs fois devant,","juste pour le plaisir","de vous voir ensemble."],
    ["Il reste à faire marcher","le fameux bouton rouge.","Tu le branches au frein.","Premier essai.","Le bus pile tellement fort","que la casquette de Marcel","passe à travers le pare-brise.","{bug}","Lou réclame le ralenti."],
    ["Vous recommencez plus doucement.","Le véhicule s’immobilise","juste en face du banc.","{bruit}","Au-dessus du pare-brise,","les lettres de la destination","défilent.","La case du terminus","est toujours vide."],
    ["« Au fait,","c’est où,","ta nouvelle maison ? »","Elle t’envoie une adresse.","Tu l’entres dans la carte.","La ligne bleue traverse la France","et s’arrête à quatre heures","de la boulangerie.","Tu refais le calcul en train."],
    ["Quatre heures, c’est long.","Tu penses à tous ces soirs","où trois rues t’ont paru","*trop loin pour aller sonner.","Tu ouvres la carte {du}","et tu ajoutes un arrêt","devant sa nouvelle adresse.","« Ça s’appelle comment, ici ? »","Elle tape « Chez Lou »."],
    ["Vendredi, la pluie est revenue.","Les déménageurs ont pris le lit,","les étagères et le bureau.","Sur la vidéo de Lou,","son ordinateur est par terre,","posé sur le dernier carton.","Tu descends le tien du bureau","et tu t’assois","comme elle, par terre."],
    ["Les passagers arrivent par deux.","Sami a mis une cravate","à son bonhomme en pyjama.","Un chien","réserve deux places.","{bruit}","Marcel tousse.","« Bonsoir à tous.","Départ dans une minute. »"],
    ["À l’ouverture des portes,","un réflexe.","Tu files au fond du bus","et tu poses ton sac","sur le siège voisin.","Lou arrive dans l’allée.","Cette fois, tu le retires","*avant même qu’elle te demande","si la place est libre."],
    ["Le moteur tousse, puis démarre.","{ciel}","Par la vitre du fond","tu vois filer {objet}.","Au premier virage,","quelqu’un appuie sur le bouton.","Une sonnerie claque.","Marcel se range","au millimètre près."],
    ["La porte avant s’ouvre.","Sami descend en marche arrière","et plante dans le sol","un petit panneau en bois.","Il a écrit le nom","de sa rue de l’époque.","« Pour le retour », dit-il.","Puis il remonte en courant,","sa cravate sur l’épaule."],
    ["À chaque nouvel arrêt,","quelqu’un ajoute un souvenir.","Un panier de basket tordu,","{debutObjet} en miniature,","la vitrine de la boulangerie","avec deux moitiés de chausson.","Lou zoome.","« Regarde la compote.","Il s’est appliqué. »"],
    ["Et soudain,","*plus rien.","Le bus s’est figé","tout près {du}.","Ton casque fonctionne encore.","Tu entends Marcel demander","si c’était prévu,","puis Lou qui murmure","« J’ai plus beaucoup de batterie. »"],
    ["Tu déroules les messages rouges.","Les dessins des autres passagers","ont rempli la mémoire.","Tu pourrais les retirer","pour arriver à l’heure.","Tu regardes le petit panier tordu","et tu demandes à Lou","combien de temps il reste.","« Six pour cent. »"],
    ["Tu te mets à taper.","Elle ouvre le fichier avec toi.","« Attends, la carte derrière nous,","on peut la recharger plus tard.","Garde juste ce qu’on voit","depuis les fenêtres du bus. »","Tu suis","son curseur","jusqu’à la bonne ligne."],
    ["{lumiere}","Le bus repart si brusquement","que tout le monde applaudit.","Un toit.","Lou colle son nez à l’écran.","Une rue se dessine.","« C’est ma nouvelle rue. »","Le moteur ralentit.","Elle a reconnu la façade."],
    ["« Terminus. »","Marcel ouvre","les deux portes à la fois.","Sur le trottoir, douze personnages","s’écartent pour laisser passer","le petit bonnet jaune.","Lou reste à côté de toi.","« Je veux voir le générique","avant de descendre. »"],
    ["Tu le lances.","La première ligne apparaît,","puis vos deux noms,","*à la même hauteur cette fois.","La liste continue de défiler.","Lou a ajouté les passagers,","la cravate de Sami,","le chauffeur du mercredi","et la dame du dépôt."],
    ["Un petit grésillement.","« Ça va couper. »","Tu cherches quoi lui dire.","« Lou,","tu me manquais déjà","*quand tu habitais ici. »","Le bonnet jaune disparaît.","La place à côté de toi","est vide."],
    ["Tu laisses le jeu ouvert.","Sur la moquette, ton téléphone","s’allume contre ton genou.","C’est une photo du bus,","prise de travers, juste avant","que la batterie lâche.","En reflet,","tu vois Lou qui sourit,","la joue sur son genou."],
    ["Plus bas,","« Demain,","j’ai quatre heures de route.","Ça te dit de m’aider","à dessiner le retour ? »","Tu reprends le vieux ticket.","Derrière,","à côté de la flèche,","il reste un peu de blanc."],
    ["Tu lui envoies un croquis","du prochain arrêt de la ligne.","Sous le petit toit en métal,","deux enfants se tiennent debout.","Ils viennent de grandir un peu.","Le téléphone vibre encore.","Lou a repris ton dessin.","Elle vous a mis à chacun","*une moitié de chausson."],
    ["Samedi, sept heures.","Ton téléphone glisse tout seul","vers le bord de ta table.","Il vibre depuis cinq minutes.","Dans la voiture du déménagement,","Lou t’envoie chaque panneau","qui lui paraît digne","d’un détour.","Il y en a déjà onze."],
    ["Tu frottes tes yeux.","« On commence par lequel ? »","Elle te renvoie le troisième.","Un nom","écrit au feutre noir","sur le dos d’une pancarte,","à l’entrée d’un jardin.","En dessous, une flèche","et le dessin d’une oreille."],
    ["Tu grossis","la photo.","« Musée des bruits perdus. »","Derrière les lettres un peu pâles,","tu devines une porte verte.","Lou a eu le temps","de la voir s’ouvrir","sur un type en chaussons","avec un micro à la main."],
    ["Vous cherchez le musée en ligne.","Le site n’a qu’une page.","Une photo du jardin,","une adresse pour les dons","et une drôle de consigne.","« Si vous enregistrez un son,","laissez quelques secondes avant","et quelques secondes après.","C’est souvent là qu’on vit. »"],
    ["Lou veut essayer tout de suite.","Tu reçois quatorze secondes","de clignotant sur l’autoroute.","Au début, tout bas,","sa mère demande à Lou","si elle veut redormir un peu.","Tu réécoutes ces quelques mots","avec la drôle d’impression","d’être assis à côté d’elles."],
    ["Tu poses ton téléphone","sur le rebord de la fenêtre.","En bas, un moteur approche.","Le souffle des freins,","deux coups de klaxon brefs,","puis toi qui dis","« Salut ! »","beaucoup trop fort pour quelqu’un","qui habite au quatrième."],
    ["« Marcel ? »","« En personne. »","Tu lui envoies l’enregistrement.","À l’autre bout du fil,","Lou l’ajoute à la bande-son","de votre premier arrêt,","{depart}.","Quand le bus ouvre ses portes,","ta voix accueille les passagers."],
    ["Vous passez le trajet à guetter","les bruits les plus discrets.","Un lacet contre une portière,","le petit clic du thermos,","la fermeture du sac de Lou.","Puis il en manque un.","Tu sais lequel en voyant","le vieux ticket sur la table.","Le poinçon de Marcel."],
    ["Il ne s’en sert plus","depuis les cartes magnétiques.","Tu lui demandes s’il garde","un exemplaire au dépôt.","Sa réponse arrive le soir.","*« Mieux que ça.","Viens mercredi avec des piles","et le copain","qui porte une cravate. »"],
    ["Le mercredi, Sami t’attend","à la sortie des cours.","Il a mis","sa cravate.","Vous courez jusqu’au dépôt.","Dans le bureau de Marcel,","une boîte en carton","contient des dizaines de cassettes","rangées par ordre de date."],
    ["« J’enregistrais mes trajets","pour ma fille.","À l’époque,","le soir, elle voulait savoir","comment s’était passée ma journée.","Alors j’appuyais sur le bouton","au début de ma tournée","et on écoutait un bout","en préparant à manger. »"],
    ["Marcel a retrouvé la cassette","du jour de votre ticket.","Sami glisse les piles","dans le ventre du lecteur.","Tu appelles Lou.","Au milieu des appareils neufs","de sa nouvelle cuisine,","une fenêtre minuscule s’ouvre","sur l’ancien dépôt."],
    ["Le ruban tourne.","Un souffle de poussière,","une pièce qui tombe,","puis deux claquements secs.","Le poinçon.","Tu tends la main","pour arrêter la cassette,","mais Lou te rappelle","la règle du musée."],
    ["Tu laisses défiler le ruban.","Une voix d’enfant demande","si on peut payer en dessins.","Tu entends Marcel rire,","et juste derrière,","un petit bruit mouillé.","Sami fronce","les sourcils.","« C’est quoi ce truc ? »"],
    ["« La compote. »","*Vous éclatez de rire.","Tu reconnais ta propre voix","qui promet de tout nettoyer","et Lou qui propose à Marcel","la moitié la moins écrasée.","Vous écoutez la suite","assis par terre, les genoux","contre le bureau."],
    ["Avant de repartir, tu demandes","si vous pouvez garder un extrait.","Marcel vous donne le bruit","du poinçon et son rire.","Pour le reste, il sourit.","« Je vais appeler ma fille.","On a une émission en retard. »","En sortant, tu entends déjà","la tonalité du téléphone."],
    ["Ce soir-là, dans le jeu,","Lou installe un abri vert","au bout de la ligne.","{ciel}","Au lieu du tableau des horaires,","une rangée de boutons rouges","permet de choisir un bruit.","Tu essaies","celui du poinçon."],
    ["La première fois,","tu es dans ta chambre.","La deuxième fois,","tu as huit ans.","Tu sens la banquette rêche","sous tes doigts collants.","Tu penses à tous les petits sons","que Lou n’entendra plus","en bas de chez elle."],
    ["« Dis, Lou,","tu veux","qu’on laisse une place vide ? »","Elle déplace le dernier bouton","pour en ajouter un autre.","Vous le reliez à une boîte","où les gens pourront déposer","un petit bout sonore","de chez eux."],
    ["Pendant plusieurs jours, rien.","Tu ouvres la boîte matin et soir.","Tu vérifies","le code.","Tout fonctionne.","« Et toi, t’as mis quoi ? »","te demande Lou.","Tu n’avais pas pensé","à te poser la question."],
    ["Tu enregistres la porte du frigo","qui fait un bruit de trompette,","puis ta mère qui imite","la porte du frigo.","Tu lui fais écouter le résultat.","« Tu peux le mettre,","à condition","que je choisisse la photo. »","Vous cherchez un cadre doré."],
    ["Le lendemain, une autre trompette","attend à côté de la vôtre.","Un tout petit garçon souffle","dans un rouleau en carton.","Il s’est enregistré six fois","avant de réussir à dire","« Pour la dame","du frigo » sans rire.","Ta mère réclame une copie."],
    ["Bientôt,","chaque soir,","des enveloppes apparaissent","au pied de l’abri vert.","Une voix, une adresse,","un petit bruit à sauver.","Vous avez pris l’habitude","d’ouvrir le courrier ensemble,","même les jours de dispute."],
    ["Justement, ce soir, Lou arrive","avec deux minutes de retard.","Tu reconnais le double saut,","le tour sur elle-même,","*l’éternelle révérence de travers.","Tu réponds, comme chaque fois,","et tu lui fais signe","de venir s’asseoir près de toi.","La boîte vient de tinter."]
  ].flat();
  const links = [
    ["Il est tard chez vous deux.","Avant de partir, Lou ajoute","une petite lumière à la fenêtre","de votre abri vert.","« Comme ça ils sauront","qu’on relève toujours le courrier. »","{ciel}","Au matin, derrière la vitre,","une autre lettre attend."],
    ["Tu étends la carte sur ton lit.","Les arrêts de la ligne 18","ont dépassé le bord du papier.","Tu envoies une photo à Lou.","Elle te répond par la sienne.","Le plan de son côté","remonte déjà sur le mur.","Tu lui proposes de regarder","où vous emmène le prochain pli."],
    ["Mercredi, en attendant le bus,","tu entends un rire familier.","Marcel se penche au carreau.","« Vous avez de la place","pour une lettre de plus ? »","Il te tend un bout de papier","plié en forme d’avion.","Lou est déjà en ligne","quand tu le déplies."],
    ["Il pleut chez Lou.","À travers son micro,","tu entends l’eau battre la vitre.","« Ton tour de lire », dit-elle.","Tu te racles la gorge","avec le sérieux de Marcel","quand il annonce un arrêt.","Une petite main jaune désigne","l’enveloppe en haut de la pile."],
    ["Certains soirs, vous discutez","jusqu’à en oublier le jeu.","Le jour suivant, vous restez","un long moment sans parler.","Aujourd’hui, c’est un mélange.","{bruit}","Lou parle de ses nouveaux voisins","pendant que tu ouvres le pli","qui vient juste d’arriver."],
    ["Sami vous offre un tampon","avec vos deux prénoms dessus.","Tu essaies sur ta main.","Lou te montre la sienne","à travers la webcam.","Les lettres sont à l’envers.","Il faudra refaire le tampon.","Pour le moment, tu l’essaies","au dos du courrier suivant."],
    ["Les vacances arrivent doucement.","Tu as trouvé un train","qui fait le trajet jusqu’à Lou.","Elle a déjà repéré","la meilleure boulangerie du coin.","En attendant votre mercredi,","vous avez rendez-vous ce soir","à l’arrêt de la ligne 18,","pour y ouvrir une enveloppe."],
    ["Une tache de chocolat","mange le coin du papier.","« Ça, c’est toi », dit Lou.","Tu protestes jusqu’à remarquer","que la tache se déplace","quand tu tournes le courrier.","Tu essuies ton écran.","Lou a ce rire qui te donne","du mal à finir ta phrase."],
    ["Un dimanche, tu retrouves","votre premier dessin du bus.","Deux places et rien d’autre.","Tu regardes le nombre de gens","qui empruntent la ligne à présent.","Vous avez gardé deux places","tout au fond, contre la vitre.","Lou s’y installe avec toi.","Elle déplie un mot."],
    ["Vous enregistrez une annonce","pour les nouveaux passagers.","Il vous faut onze essais","pour la faire sans rire.","À la douzième tentative,","on entend la boîte tinter","juste après « Bienvenue ».","Lou te regarde.","Vous gardez cette prise."],
    ["Un soir, on frappe à ta porte.","Ta mère te tend un paquet.","Entre deux feuilles de journal,","un petit bus en bois,","avec un sapin à l’envers.","Sur le toit, un mot de Lou.","« À poser près du clavier","en cas de panne. »","Sous le bus, une lettre."],
    ["À force de lire des lettres,","tu reconnais les écritures.","Certains envoient des nouvelles,","d’autres un mot de remerciement.","Celle de ce soir","est écrite de deux couleurs.","Tu te rapproches de l’écran.","« Je prends les mots en bleu.","Tu lis les autres, Lou ? »"]
  ];
  const letters = [
    [
      ["Le fichier de Mina commence","par un souffle de pneu.","Son grand frère pousse","un petit vélo dans le parc.","Il répète « Je te tiens »","à peu près tous les mètres.","Et puis,","tout bas,","il dit « Regarde »."],
      ["Un tour de roue,","deux tours de roue,","un petit cri aigu.","« Tu tiens ? »","Plus personne ne répond.","Le micro est resté","dans la poche du grand frère.","On entend le vélo partir","et le frère qui court."],
      ["Lou cherche une bicyclette","dans les dessins de réserve.","Tu fabriques un chemin","qui descend vers {objet}.","{ciel}","Dans les virages, tu places","deux traces de baskets,","de plus en plus loin","du sillon des deux roues."],
      ["Le lendemain Mina vous écrit","qu’il n’y avait pas de virage.","Tu changes la forme du chemin.","Elle ajoute un détail.","Le vélo était vert.","Trois messages plus tard,","c’est elle","qui dessine le reste.","Vous la laissez conduire."],
      ["Quand tu reviens dans le jeu,","Mina a garé son vélo","près de la boîte verte.","Sur le porte-bagages,","une paire de baskets rouges,","les mêmes que celles","de son grand frère.","En passant tout près,","tu l’entends courir."]
    ].flat(),
    [
      ["Le premier son dure","une fraction de seconde.","Tu crois reconnaître une touche","de vieux clavier mécanique.","« Moi,","j’entends plutôt une dent","qui tombe dans un verre. »","Lou a toujours eu","des idées très précises."],
      ["Sur l’enveloppe, un mot.","« Cuisine. »","Tu ouvres tous tes tiroirs.","Tu testes les couvercles,","les fourchettes et le grille-pain.","Ta mère te voit passer","avec une passoire sur la tête.","Elle ne demande même plus","pourquoi tu fais ça."],
      ["Il faut que Sami arrive","pour trouver la réponse.","« Un pot de confiture ! »","Tu essaies celui du frigo.","La petite bosse du couvercle","fait exactement le même bruit.","{bruit}","« Chez moi on ouvre ça","quand ma sœur revient. »"],
      ["Il raconte les tartines","qu’ils mangeaient à quatre heures","debout, devant l’évier,","à cause des miettes.","Lou pose deux assiettes","à côté de {objet}.","Tu ajoutes","un pot et deux couteaux.","Sami s’occupe des miettes."],
      ["Il a mis juste une miette","au milieu des deux assiettes.","« Elle est toute seule ? »","Sami te demande de zoomer.","Tu te penches sur l’écran.","La miette a une maison,","des volets, un jardin","et une toute petite boîte","qui ressemble à la vôtre."]
    ].flat(),
    [
      ["La voix de Solal chuchote","au milieu de la nuit.","« Vous l’entendez, là ? »","Tu montes le son.","Un ronflement traverse la pièce","puis un autre,","légèrement plus aigu.","Lou s’étouffe de rire.","« Des grenouilles ? »"],
      ["Solal joint une photo.","Deux énormes chiens blancs","dorment le ventre en l’air","et les pattes emmêlées.","Entre les deux,","un bout de pyjama rayé.","Cette place avait longtemps","été celle de Solal.","Il écrit qu’il a grandi."],
      ["Vous essayez de faire tenir","ces deux montagnes de poils","sous le toit du musée.","Il y a un problème","avec la longueur des queues.","{ciel}","Lou agrandit le bâtiment.","Il reste encore un chien","dont le museau dépasse."],
      ["Tu suggères prudemment","de faire des chiens plus petits.","« Ah non », dit Lou.","Elle a plutôt l’idée","de faire disparaître les murs","quand vient le soir.","{lumiere}","Les étoiles leur tiennent lieu","de plafond."],
      ["Solal vous demande un service.","Il aimerait que les visiteurs","puissent se glisser au milieu.","Tu poses un petit coussin bleu","entre les deux ventres blancs.","Lou essaie la place.","Tu dois l’appeler trois fois","avant qu’elle daigne revenir","ouvrir la boîte avec toi."]
    ].flat(),
    [
      ["Un rythme de quatre coups","résonne à tes oreilles.","Deux lents, deux rapides.","Quelqu’un répond de loin","dans le même ordre.","Les coups se répètent","et deviennent de la musique.","Tu pianotes sur ton bureau","pour attraper le rythme."],
      ["La lettre est de Nora.","« Chez nous, les chambres","ont un mur en commun.","Ma sœur me dit bonne nuit","comme ça, depuis toujours.","Dimanche, elle prend un appart.","J’ai voulu garder une trace","avant de mettre son lit","dans le camion. »"],
      ["Lou baisse un peu les yeux.","{bruit}","Vous vous remettez au travail.","Tu installes deux portes","près de {objet}.","Lou leur donne des couleurs","qui vont bien ensemble.","Derrière, vous dessinez","une chambre pour chaque sœur."],
      ["Il y a une différence","avec les chambres pour de vrai.","Tu relies les deux murs","à travers la carte entière.","Il suffit de taper","contre celui de gauche","pour sentir","dans la manette de droite","les quatre petits coups."],
      ["Un soir, en fermant le jeu,","tu passes devant les chambres.","Les deux portes sont occupées.","La gauche porte un N.","L’autre est décorée de cartons.","Quatre coups te parviennent,","timides au début,","puis un grand roulement","qui traverse toute la carte."]
    ].flat(),
    [
      ["Ce que tu entends d’abord,","c’est la mer.","Puis, en écoutant mieux,","une foule dans un gymnase,","des baskets sur le parquet","et les deux coups de sifflet","qui marquent la fin","d’un match très serré.","Quelqu’un appelle Yann."],
      ["« C’est moi qui enregistre »,","explique Yann dans son message.","« J’ai marqué contre mon camp.","Là, on entend les gens","qui descendent des gradins.","Je voulais juste sortir vite.","Écoutez après la porte,","quand le bruit s’arrête.","Je l’avais jamais entendu. »"],
      ["Tu fermes les yeux.","La poignée de la porte grince.","Une toute petite voix","demande à son père","si elle peut quand même","avoir le maillot de Yann.","{bruit}","Le père répond doucement","qu’il va voir ce qu’il peut faire."],
      ["Tu dessines une vitrine","près de {objet}.","Lou essaie plusieurs maillots","avant d’avoir le bon.","Le flocage est compliqué.","Chaque fois qu’elle écrit le nom,","le tissu se plie","exactement au mauvais endroit.","Tu épingles les manches."],
      ["Yann vous remercie le soir même.","Il vous envoie une photo.","Le maillot est immense","sur une toute petite personne","qui sourit jusqu’aux oreilles.","C’est beaucoup mieux","que toutes tes épingles.","Vous enlevez la vitrine","pour accrocher la photo."]
    ].flat(),
    [
      ["Sous le rabat du courrier,","un petit carré noir.","Il faut monter la luminosité","pour y deviner une salle","avec des rangées de fauteuils.","« C’est le dernier soir","du cinéma de mon quartier »,","explique une voix très jeune.","Une porte bat en mesure."],
      ["Un monsieur compte à rebours.","Sur le zéro,","la salle se met à siffler.","Le projecteur se réveille.","Tu attends la suite,","mais le fichier s’arrête.","« Et le film ? »","Lou éclaire sa chambre","avec la lampe de son téléphone."],
      ["Une ombre de lapin","apparaît derrière son oreille.","Tu attrapes ta lampe.","Tu as complètement oublié","comment faire un oiseau.","{ciel}","Tu arrives à produire","une espèce de poule","qui a peur de voler."],
      ["Vous en faites le premier film","du cinéma de la ligne 18.","Le lapin aide la poule","à construire une paire d’ailes.","Il faut du bois, du tissu,","et beaucoup de patience.","{lumiere}","Pendant les essais,","le lapin perd une oreille."],
      ["À la première séance,","vous avez trois spectateurs.","Ils restent pour la suivante.","Et celle d’après.","En quittant le cinéma,","tu remarques que la poule","survole encore la salle,","même après le générique.","Lou a oublié de la poser."]
    ].flat(),
    [
      ["Il y a quelque chose de lourd","dans la nouvelle enveloppe.","Une femme a dessiné un paquet","avec, tout au fond,","un petit moulin en bois.","En appuyant au centre,","tu entends le bruit des grains","qui craquent sous la meule.","Puis une voix qui compte."],
      ["« Quarante et un,","quarante-deux… »","C’est la grand-mère de Jeanne.","Elle sait au nombre de tours","combien de cafés elle prépare.","Jeanne lui en offre un électrique","à chaque anniversaire.","Chaque année, la boîte repart","sous le bras de Jeanne."],
      ["Lou a envie de comprendre.","Vous attendez la fin du compte.","Le bois frotte une dernière fois.","« Jeanne, quand tu fais ça","avec ton engin là,","t’as déjà fini","avant d’avoir eu le temps","de me raconter quoi que ce soit. »","On entend deux rires."],
      ["Tu traces une manivelle","à côté de {objet}.","À chaque tour complet,","la voix de Jeanne raconte","un bout de sa semaine.","Il y a une dispute,","une bonne note en physique","et même un rendez-vous","chez un coiffeur pour chiens."],
      ["Lou s’arrête au milieu.","« Au fait, et toi,","ta semaine ? »","Tu tournes la manivelle à vide","en racontant ton dernier match.","{ciel}","Au bout du chemin,","le petit moulin déborde.","Vous n’avez pas pensé aux tasses."]
    ].flat(),
    [
      ["Dans la lettre de Farid,","un enfant essaie de siffler.","Le souffle sort sans la note.","Une voix plus âgée dit","de rentrer un peu les lèvres.","Tu essaies devant l’écran.","C’est beaucoup plus difficile","que dans ton souvenir.","Lou essaie aussi."],
      ["« Le premier, c’est mon père.","Le deuxième, c’est moi »,","dit Farid dans l’enregistrement.","Tu reviens au début du fichier.","La petite voix vient","d’une cassette de vacances.","L’autre vient d’une vidéo","filmée dans le même camping","trente ans plus tard."],
      ["Lou les met côte à côte.","Le souffle du père commence","pile au moment où le fils","s’arrête pour reprendre de l’air.","Les deux se passent le relais","sans jamais se rencontrer.","{bruit}","Il manque une note","pour que ça devienne un sifflet."],
      ["Tu demandes à Farid","s’il a fini par y arriver.","Il vous répond que non.","Son père non plus.","Mais il connaît quelqu’un","à qui vous devriez demander.","Une minute après, une vidéo","arrive dans la boîte.","Une petite fille montre ses dents."],
      ["Elle pose deux doigts","de chaque côté de sa bouche.","Tu baisses le volume juste à temps.","Un sifflement de locomotive","retentit {ici}.","Lou lui propose le poste","de cheffe de gare.","La petite fille veut savoir","si elle aura un chapeau."]
    ].flat(),
    [
      ["Une longue inspiration,","le couinement d’un tabouret,","puis à nouveau le silence.","Tu crois le fichier terminé.","Il reste quatre minutes.","Sur l’enveloppe, on peut lire","« Premier concert de Lisa »","et une date écrite","avec un crayon vert."],
      ["« J’avais huit ans », raconte Lisa.","« Quand j’ai vu le public,","j’ai oublié comment commençait","mon morceau de piano.","Je suis restée là","à contempler les touches.","Mon prof était au premier rang.","Il avait les mains comme ça. »","Elle envoie une petite photo."],
      ["Deux mains bien à plat","sur un pantalon en velours.","Sur le genou de gauche,","un doigt un peu levé.","Tu poses tes propres mains","sur le tissu de ton jean.","Le petit doigt de Lisa","bouge exactement comme le tien.","Tu comprends enfin son geste."],
      ["Il jouait les notes pour elle","sur son pantalon en velours.","À la fin du fichier,","Lisa trouve enfin la première.","Tu sens tes épaules se détendre","comme si tu venais toi aussi","de t’asseoir au piano.","{ciel}","« On garde combien de silence ? »"],
      ["Lou regarde le petit tabouret","que tu viens de dessiner.","« Les quatre minutes, je crois. »","Tu places une chaise à côté","pour ceux qui voudront attendre.","Ce soir-là, vous restez là","jusqu’au bout, les mains à plat,","à essayer d’accompagner Lisa","sur vos pianos en jean."]
    ].flat(),
    [
      ["Tu ouvres une enveloppe bleue.","Le papier sent presque la piscine.","Il y a un dessin","avec trois couloirs de nage","et un carré tout rouge","au bord du plus petit bassin.","Une voix demande à Noé","s’il a pied.","Noé répond qu’il vérifie."],
      ["L’eau s’agite quelques secondes.","Une bouffée d’air,","puis une voix triomphante.","« Maintenant, oui ! »","Tu souris en attendant la suite.","Noé explique qu’il revenait","chaque été dans cette piscine","avec la même question","et le même maillot trop grand."],
      ["Vous avez besoin d’un bassin.","Tu dessines un rectangle","au pied de {objet}.","Lou essaie une eau turquoise","qui lui rappelle son bonnet","de natation en primaire.","Le carré rouge, par contre,","vous ne savez toujours pas","ce qu’il représente."],
      ["C’est un tout petit carreau","posé au fond du bassin.","Le maître nageur l’avait collé","pour que Noé puisse mesurer","exactement au même endroit","le chemin parcouru par ses jambes.","Lou le pose au fond.","Tu ajoutes une date","sur le rebord blanc."],
      ["L’hiver suivant, dit Noé,","ils ont refait le carrelage.","Dans le vestiaire, son père","lui a tendu un paquet","enveloppé dans sa serviette.","Tu sais déjà ce qu’il contient.","Lou peint un second carré rouge,","cette fois tout au fond","de ton sac de piscine."]
    ].flat(),
    [
      ["Le bruit ressemble à du gravier","qu’on remue dans un seau.","Puis le seau s’arrête","et quelqu’un demande doucement","« Tu me reconnais ? »","Un son bref revient de loin.","Lou colle le casque à son oreille.","Tu lis la signature.","« Agathe, septième étage. »"],
      ["Tous les matins, Agathe prend","le même vieil ascenseur.","Elle le reconnaît au son","qu’il fait avant de s’ouvrir.","Depuis la semaine dernière,","ils ont changé le moteur.","« Je voudrais savoir","si je pourrais retrouver","le premier chez vous. »"],
      ["Tu as déjà des câbles,","une cabine de téléphérique","et de quoi faire sept étages.","Lou installe des fenêtres","sur chacun des paliers.","{ciel}","Agathe tient à ce que","le bouton du troisième étage","soit légèrement de travers."],
      ["À l’essai, c’est parfait.","Un petit grincement,","un frottement de chaussures","et la voix d’Agathe.","Tu viens de comprendre","à qui elle posait la question.","Tous les matins, sa voisine","du troisième montait avec elle","jusqu’à la terrasse du septième."],
      ["Elle aussi a enregistré","les bruits de l’ascenseur.","Vous ajoutez les deux fichiers","l’un à la suite de l’autre.","« Tu me reconnais ? »","« À tes pas, oui. »","Les portes coulissent.","Vous laissez la cabine repartir","pour écouter leurs voix d’en bas."]
    ].flat(),
    [
      ["La lettre suivante est vide.","Tu la retournes plusieurs fois.","Dans le coin inférieur,","il y a un petit bouton","de la couleur du papier.","Tu l’enfonces.","« Un, deux, trois, soleil ! »","Le bouton disparaît aussitôt.","Lou arrête de bouger."],
      ["Le jeu semble avoir compris.","Une voix murmure « À toi ».","Tu fais trois pas","et tu t’immobilises à ton tour.","{ciel}","Derrière {objet},","tu distingues une tache orange","qui n’était pas là","la dernière fois."],
      ["Un bonnet rayé se découvre","et file vers l’arrêt de bus.","Lou connaît le coupable.","Sami a écrit un petit jeu","avec les outils de Lou.","Il vous fait signe au loin.","Tu cours après lui,","puis tu t’arrêtes juste avant","le dernier mot de la comptine."],
      ["Sami vous a tendu un piège.","Il a retrouvé dans ses photos","toute une série de grimaces","que vous faisiez étant petits.","Au moindre mouvement,","l’une d’elles apparaît en grand","sur les vitres du bus.","Lou te regarde.","Tu bouges exprès."],
      ["La photo qui apparaît","te montre dans la cour,","les deux pieds en l’air,","la bouche pleine de gâteau.","Sur le bord gauche,","Lou fait la même tête.","Au bout d’un moment,","vous vous remettez à courir","pour en voir une autre."]
    ].flat()
  ];
  const stride = letters[0].length + links[0].length;
  const titles = ['L’invitation','Les deux noms','Le carton','Le plan','Le salon','Le ticket',
    'La banquette','Le départ','Le terminus','Le musée','La cassette','La boîte verte'];
  const post = ['Les petites roues','La cuisine','Deux coussins','De l’autre côté','Le maillot','Le cinéma',
    'Un tour de plus','Le sifflet','Le concert','Le carreau rouge','Le septième','Soleil'];
  const cap = s => s[0].toLocaleUpperCase('fr-FR') + s.slice(1);
  const place = i => cap(places[i].lieu);
  const renderArrival = i => places[i].ici;
  const transition = (from,to)=> from===null || from===to ? place(to) : place(from)+'  →  '+place(to);
  // Each set of letters visits all twelve senders. A new round has a
  // different order. No letter repeats at the change of round.
  function sequence(seed, round) {
    const ids = letters.map((_,i)=>i);
    let value = (seed + Math.imul(round+1, 39623)) >>> 0;
    for (let i=ids.length-1;i>0;i--) {
      value = (Math.imul(value,1664525)+1013904223) >>> 0;
      const j = value % (i+1);
      [ids[i],ids[j]]=[ids[j],ids[i]];
    }
    return ids;
  }
  function locate(pos,seed) {
    if (pos<book.length) return {title:titles[Math.floor(pos/72)],text:book[pos]};
    const n=pos-book.length, envelope=Math.floor(n/stride), round=Math.floor(envelope/letters.length);
    const order=sequence(seed,round);
    if(round && order[0]===sequence(seed,round-1).at(-1)) [order[0],order[1]]=[order[1],order[0]];
    const id=order[envelope%order.length], line=n%stride;
    if(line<letters[id].length) return {title:post[id],text:letters[id][line]};
    return {title:'Le courrier',text:links[(envelope+seed+round)%links.length][line-letters[id].length]};
  }
  function pageTitle(plan) { return locate(plan.start,plan.seed).title; }
  function render(plan, pos, chapter) {
    const raw=locate(pos,plan.seed).text;
    const scene=places[chapter], origin=places[plan.first];
    const value=raw.replace(/^\*/,'').replace(/\{(\w+)\}/g,(_,name)=>{
      if(name==='debutPhoto') return origin.photo;
      if(name==='depart') return origin.ici;
      if(name==='debutObjet') return origin.objet;
      const item=scene[name];
      return Array.isArray(item) ? item[(plan.seed+pos)%item.length] : item;
    });
    return {text:value, accent:raw.startsWith('*')};
  }

  // The text cursor counts the shortest readable units. Grouping units for
  // a slower reading changes neither the plot nor the next unread position.
  function planFor(order,length,fast,cursor) {
    return {start:cursor?.at ?? 0,first:cursor?.first ?? order[0],
      seed:cursor?.seed ?? Math.floor(Math.random()*2147483647),
      from:cursor?.last ?? null,tail:cursor?.tail || [],order:[...order],length,fast};
  }
  // Tapping a landscape in the reader changes the scenery until the next
  // planned stop. The position in both the text and the music is unchanged.
  function placeAt(plan,index) {
    const per=plan.length*(plan.fast?9:3), slot=Math.floor(index/per);
    for(let i=index;plan.stops && i>=slot*per;i--){
      if(plan.stops[i]!=null) return plan.stops[i];
    }
    return plan.order[slot];
  }
  function slides(plan) {
    const out=[], step=plan.fast?1:3, per=9*plan.length/step;
    const history=plan.tail.slice(-2);
    let from=plan.from;
    for(let slot=0;slot<plan.order.length;slot++) {
      let chapter=plan.order[slot];
      for(let local=0;local<per;local++){
        chapter=plan.stops?.[out.length] ?? chapter;
        if(out.length && out.at(-1).chapter!==chapter) from=out.at(-1).chapter;
        const pos=plan.start+out.length*step;
        const pieces=Array.from({length:step},(_,i)=>render(plan,pos+i,chapter));
        const text=pieces.map(p=>p.text).join(' ');
        const key=['l',pos,step,chapter,plan.first,plan.seed].join('-');
        out.push({chapter,from,slot,text,key,pos,step,local,per,echo:history.slice(-2),
          accent:pieces.some(p=>p.accent),pieces:pieces.map(p=>p.text)});
        history.push(...pieces.map(p=>p.text));
      }
    }
    return out;
  }
  function cursor(plan,slide) {
    return {at:slide.pos+slide.step,first:plan.first,seed:plan.seed,last:slide.chapter,
      tail:[...slide.echo,...slide.pieces].slice(-2)};
  }
  function excerpt(key) {
    const [,pos,step,chapter,first,seed]=key.split('-').map(Number);
    const line=i=>render({first,seed},i,chapter).text;
    const text=Array.from({length:step},(_,i)=>line(pos+i)).join(' ');
    return {text,ch:chapter,scene:[text],beat:0};
  }
  return {place,renderArrival,placeAt,transition,planFor,slides,cursor,excerpt,pageTitle,locate,render,
    mainLength:book.length,mailLength:stride*letters.length};
})();
