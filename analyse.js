'use strict';
// Un terme canonique compte au plus une fois par réponse, même avec ses variantes.
const groupes = [
  ['Gestes et regards', {
    main: 'mains paume doigt doigts bras', lever: 'leve levee leves lever levant levent souleve tend tendue',
    regard: 'regarde regardent regards regardant regarde fixe yeux observe regarder', geste:'gestes signe signes',
    sourire:'sourit sourient sourires souriant souriante rigole rit', 'position assise':'assis assise assises',
    debout:'dresse', mouvement:'bouge marche tourne retourne avance tient ouvrir ouvre ferme fermer',
    visage:'visages expression expressions corps posture attitude',
  }],
  ['Lieu et objets', {
    porte:'portes entree seuil poignee', sac:'cartable sacs sacoche', ordinateur:'pc laptop ordinateurs ordi ecran clavier portable',
    table:'tables bureau bureaux', tasse:'tasses mug cafe verre', horloge:'heure pendule montre',
    salle:'classe ecole local salle campus fac amphi universite bibliotheque', chaise:'chaises',
    tableau:'tableaux', cahier:'feuille feuilles papier carnet cahiers stylo', 'fenêtre':'fenetres vitre',
    lumière:'soleil ombre eclairage lumineux lumineuse', lunettes:'lunette', couleurs:'couleur jaune bleu bleue marron rouge vert verte orange',
  }],
  ['Intentions et relations', {
    saluer:'salut salue saluent bonjour coucou adieu accueille accueillir accueil revoir bienvenue',
    'départ':'part partir pars quitte sort sortir va repart sortant quitte depart',
    'arrivée':'arrive arrivee arrivent entre entrer rentre rejoint venir arrive retard',
    'arrêt':'stop arreter arrete empeche bloque interrompt interruption interrompre retenir refuse refus cesse',
    attendre:'attends attend attendez patienter rester reste retient', demande:'demande demander appelle question veut souhaite invite',
    discussion:'discute discutent parle parlent parler conversation dialogue communique explique ecoute repond',
    travail:'travaille travaillent travailler etudie etudient etudier devoir projet cours reunion revision revise equipe groupe',
    entraide:'aide aider collaboration collaborent soutien cooperation ensemble amitie amis amie ami copains camarades',
    conflit:'dispute disputent bagarre reproche reproches tension conflit desaccord dispute fache fachee colere enerve enervee crie',
    'émotion':'stress stresse peur triste heureux heureuse joyeux joie surpris surprise inquiet inquiete calme detendu tendu tendue',
  }],
];
// Les marqueurs de valence ne changent pas le score des familles.
const positive = 'sourire sourit sourient sourires souriant souriante sympa agreable chaleur chaleureux chaleureuse accueille bienvenue contente content contents joie joyeux joyeuse heureux heureuse bonheur entraide amical amicale amitie aide aider rigole rit rire detendu detendue rassure positif positive gentil gentille calme serein sereine'.split(' ');
const negative = 'tension tensions tendu tendue tendus tendues stress stresse stressee peur inquiet inquiete anxieux anxieuse nerveux nerveuse inquietude dispute disputent desaccord conflit reproche gronde agace agacee enerve enervee colere fache fachee menace menacant crie crient triste tristesse mechant brusque bagarre rejette ignore rejet agressif agressive ennuye negatif negative mal malaise mecontent mecontente'.split(' ');
const familles = [...groupes.map(x=>x[0]), 'Plusieurs thèmes', 'Hors lexique'];
const tons = ['Positive', 'Négative', 'Mixte', 'Indéterminée'];
const tokens = s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').match(/[a-z]+/g)||[];
const index = new Map();
groupes.forEach(([,dict],i)=>{
  for(const [mot,alias] of Object.entries(dict)){
    const forms = tokens(alias);
    if(!mot.includes(' ')) forms.push(...tokens(mot));
    for(const f of forms) index.set(f,{mot,i});
  }
});
function lire(texte){
  const mots = new Set(), scores=groupes.map(()=>0);
  const ts=tokens(texte); let pos=false,neg=false;
  ts.forEach((word,j)=>{
    const hit=index.get(word);
    if(hit && !mots.has(hit.mot)){mots.add(hit.mot);scores[hit.i]++}
    if(!ts.slice(Math.max(0,j-3),j).some(t=>['pas','sans','aucun','aucune','jamais','ni'].includes(t))){
      pos ||= positive.includes(word); neg ||= negative.includes(word);
    }
  });
  const max=Math.max(...scores);
  const famille=max===0 ? 4 : scores.filter(x=>x===max).length>1 ? 3 : scores.indexOf(max);
  return {famille,ton:pos?(neg?2:0):(neg?1:3),mots:[...mots]};
}
function vide(){return {n:0,noms:familles,tons,classes:familles.map(()=>0),valences:tons.map(()=>0),mots:{},parClasse:familles.map(()=>({}))}}
function ajouter(stats,s){
  const a=lire(s);
  stats.n++; stats.classes[a.famille]++; stats.valences[a.ton]++;
  for(const k of a.mots) for(const counts of [stats.mots,stats.parClasse[a.famille]]) counts[k]=(counts[k]||0)+1;
}
module.exports={lire,vide,ajouter};
