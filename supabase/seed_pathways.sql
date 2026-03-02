-- ═══════════════════════════════════════════════════════════
-- SEED : Table pathways — Les 22 Voies Beyonder Standard
-- Généré automatiquement depuis src/data/pathways.ts
-- À exécuter dans le SQL Editor de Supabase
-- ═══════════════════════════════════════════════════════════

-- 1 — Voie du Fou
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  1,
  $$Voie du Fou$$,
  $$Le Fou (Lord of Mysteries)$$,
  $$Tromperie, Marionnettes, Miracles, Mystères$$,
  '#C9A227',
  ARRAY[2, 3],
  $$La voie de ceux qui marchent entre les mystères, maîtres du déguisement, de la manipulation et des miracles. Au sommet se trouve le Seigneur des Mystères.$$,
  '[{"level":9,"name":"Seer","abilities":[{"name":"Divination","description":"Divination par pendule, interprétation des rêves et méditation.","spirituality_cost":3,"cooldown_rounds":0},{"name":"Spirit Vision","description":"Perçoit le monde spirituel et les auras émotionnelles.","spirituality_cost":2,"cooldown_rounds":0}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Clown","abilities":[{"name":"Distorsion faciale","description":"Modification temporaire des traits du visage.","spirituality_cost":8,"cooldown_rounds":0},{"name":"Performance","description":"Maîtrise du spectacle, agilité surnaturelle, misdirection.","spirituality_cost":5,"cooldown_rounds":0}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Magician","abilities":[{"name":"Flame Jump","description":"Téléportation dans les flammes.","spirituality_cost":15,"cooldown_rounds":1},{"name":"Air Bullet","description":"Comprime l''air en projectiles invisibles.","spirituality_cost":10,"cooldown_rounds":0}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Faceless","abilities":[{"name":"Transformation complète","description":"Adopte parfaitement l''apparence et les pouvoirs d''une autre personne.","spirituality_cost":30,"cooldown_rounds":3},{"name":"Creeping Hunger","description":"Utilise les capacités d''esprits scellés dans un gant.","spirituality_cost":35,"cooldown_rounds":2}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Marionettist","abilities":[{"name":"Fils de marionnette","description":"Contrôle temporaire d''un être vivant ou mort.","spirituality_cost":60,"cooldown_rounds":3},{"name":"Paper Figurine Substitution","description":"Redirige les dégâts vers une figurine de papier.","spirituality_cost":50,"cooldown_rounds":5}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Bizarro Sorcerer","abilities":[{"name":"Grafting","description":"Greffe des capacités d''un Beyonder à un autre.","spirituality_cost":120,"cooldown_rounds":8},{"name":"Beyonder Ability Theft","description":"Dérobe temporairement les pouvoirs d''un ennemi.","spirituality_cost":100,"cooldown_rounds":6}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"Scholar of Yore","abilities":[{"name":"Historical Projection","description":"Invoque des personnages ou objets du passé.","spirituality_cost":250,"cooldown_rounds":10},{"name":"Manipulation du destin","description":"Altère les fils du destin autour d''une cible.","spirituality_cost":200,"cooldown_rounds":8}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Miracle Invoker","abilities":[{"name":"Miracle","description":"Réalise un miracle en puisant dans les règles du monde.","spirituality_cost":400,"cooldown_rounds":15},{"name":"Paper Angel","description":"Invoque un ange de papier quasi-divin.","spirituality_cost":350,"cooldown_rounds":10}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"Attendant of Mysteries","abilities":[{"name":"Authority of Mysteries","description":"Commande aux lois du mystère et du destin.","spirituality_cost":800,"cooldown_rounds":0},{"name":"Sefirah Castle Connection","description":"Lien direct au Château Sefirah.","spirituality_cost":600,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"Fool","abilities":[{"name":"Divinité — Lord of Mysteries","description":"Puissance divine absolue sur les mystères, le destin et la tromperie.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- 2 — Voie de l'Erreur
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  2,
  $$Voie de l'Erreur$$,
  $$Le Fou (Lord of Mysteries)$$,
  $$Vol, Parasitisme, Tromperie, Temps$$,
  '#4A0E0E',
  ARRAY[1, 3],
  $$La voie des voleurs et parasites, experts en tromperie et manipulation du temps. Voisine du Fou.$$,
  '[{"level":9,"name":"Marauder","abilities":[{"name":"Theft","description":"Vole des objets avec une dextérité surnaturelle.","spirituality_cost":3,"cooldown_rounds":0},{"name":"Trap Detection","description":"Perçoit les pièges et les dangers cachés.","spirituality_cost":2,"cooldown_rounds":0}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Swindler","abilities":[{"name":"Disguise","description":"Déguisement convaincant et changement d''identité.","spirituality_cost":8,"cooldown_rounds":0},{"name":"Perfect Lie","description":"Mensonge indétectable par les moyens normaux.","spirituality_cost":10,"cooldown_rounds":3}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Cryptologist","abilities":[{"name":"Code Breaking","description":"Déchiffre tous les codes et langages secrets.","spirituality_cost":15,"cooldown_rounds":0},{"name":"Information Concealment","description":"Cache des informations dans des objets ou des esprits.","spirituality_cost":12,"cooldown_rounds":0}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Prometheus","abilities":[{"name":"Flame Steal","description":"Vole le feu (énergie, pouvoir) d''une source.","spirituality_cost":35,"cooldown_rounds":3},{"name":"Knowledge Gift","description":"Transmet instantanément un savoir à un allié.","spirituality_cost":30,"cooldown_rounds":5}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Dream Stealer","abilities":[{"name":"Dream Invasion","description":"Pénètre et manipule les rêves d''une cible.","spirituality_cost":60,"cooldown_rounds":5},{"name":"Ability Steal","description":"Vole temporairement une capacité Beyonder.","spirituality_cost":70,"cooldown_rounds":8}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Parasite","abilities":[{"name":"Parasitism","description":"Parasite un hôte, absorbant ses capacités.","spirituality_cost":120,"cooldown_rounds":5},{"name":"Body Swap","description":"Échange temporaire de corps avec une cible.","spirituality_cost":100,"cooldown_rounds":8}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"Mentor of Deceit","abilities":[{"name":"Grand Deception","description":"Altère la perception de la réalité pour une zone entière.","spirituality_cost":250,"cooldown_rounds":12},{"name":"Identity Devouring","description":"Copie complètement une personne.","spirituality_cost":200,"cooldown_rounds":10}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Trojan Horse of Destiny","abilities":[{"name":"Destiny Parasitism","description":"Parasite le destin d''un être.","spirituality_cost":450,"cooldown_rounds":0},{"name":"Existence Theft","description":"Vole l''existence même d''une cible.","spirituality_cost":400,"cooldown_rounds":0}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"Worm of Time","abilities":[{"name":"Time Authority","description":"Manipule le temps à volonté.","spirituality_cost":800,"cooldown_rounds":0},{"name":"Time Parasitism","description":"Parasite le flux temporel lui-même.","spirituality_cost":700,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"Error","abilities":[{"name":"Divinité — Error","description":"Puissance divine absolue sur l''erreur, le vol et le temps.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- 3 — Voie de la Porte
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  3,
  $$Voie de la Porte$$,
  $$Le Fou (Lord of Mysteries)$$,
  $$Espace, Dimensions, Voyage, Secrets$$,
  '#6B4E2A',
  ARRAY[1, 2],
  $$La voie des voyageurs dimensionnels et des maîtres de l'espace. Ils ouvrent les portes entre les mondes.$$,
  '[{"level":9,"name":"Apprentice","abilities":[{"name":"Spirit Vision","description":"Perçoit les auras et les traces Beyonder.","spirituality_cost":3,"cooldown_rounds":0},{"name":"Spell Casting","description":"Lancements de sorts rituels de base.","spirituality_cost":5,"cooldown_rounds":0}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Trickmaster","abilities":[{"name":"Spell Enhancement","description":"Sorts plus puissants et plus variés.","spirituality_cost":10,"cooldown_rounds":1},{"name":"Counter Spell","description":"Annule un sort ennemi.","spirituality_cost":8,"cooldown_rounds":2}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Astrologer","abilities":[{"name":"Astrology","description":"Divination par les étoiles, précise et fiable.","spirituality_cost":18,"cooldown_rounds":3},{"name":"Star of Lightning","description":"Invoque la foudre stellaire.","spirituality_cost":20,"cooldown_rounds":2}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Scribe","abilities":[{"name":"Spell Recording","description":"Enregistre et reproduit les sorts observés.","spirituality_cost":35,"cooldown_rounds":3},{"name":"Quick Cast","description":"Lance des sorts sans rituel.","spirituality_cost":30,"cooldown_rounds":1}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Traveler","abilities":[{"name":"Teleportation","description":"Téléportation instantanée vers un lieu connu.","spirituality_cost":60,"cooldown_rounds":3},{"name":"Dimensional Travel","description":"Traverse les barrières entre les mondes.","spirituality_cost":70,"cooldown_rounds":8}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Secrets Sorcerer","abilities":[{"name":"Secret Detection","description":"Perçoit tous les secrets cachés dans une zone.","spirituality_cost":100,"cooldown_rounds":5},{"name":"Space Folding","description":"Comprime ou distord l''espace.","spirituality_cost":120,"cooldown_rounds":5}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"Wanderer","abilities":[{"name":"Interplanar Gate","description":"Ouvre un portail vers n''importe quelle dimension.","spirituality_cost":250,"cooldown_rounds":10},{"name":"Spatial Domination","description":"Contrôle total de l''espace dans une zone.","spirituality_cost":200,"cooldown_rounds":8}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Planeswalker","abilities":[{"name":"Universal Access","description":"Accès à tous les endroits et dimensions.","spirituality_cost":400,"cooldown_rounds":0},{"name":"Spatial Prison","description":"Prison dimensionnelle indestructible.","spirituality_cost":450,"cooldown_rounds":0}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"Key of Stars","abilities":[{"name":"Star Gate Authority","description":"Maîtrise des portes stellaires.","spirituality_cost":800,"cooldown_rounds":0},{"name":"Dimensional Sovereignty","description":"Souveraineté sur l''espace lui-même.","spirituality_cost":700,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"Door","abilities":[{"name":"Divinité — Door","description":"Puissance divine absolue sur l''espace et les dimensions.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- 4 — Voie du Visionnaire
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  4,
  $$Voie du Visionnaire$$,
  $$Dieu Tout-Puissant (God Almighty)$$,
  $$Psychologie, Rêves, Manipulation mentale, Dragons$$,
  '#5B2C8A',
  ARRAY[5, 6, 7, 8],
  $$La voie de ceux qui lisent les pensées, manipulent les émotions et tissent les rêves. Les dragons descendent de cette voie.$$,
  '[{"level":9,"name":"Spectator","abilities":[{"name":"Emotion Reading","description":"Perçoit les émotions superficielles d''une cible.","spirituality_cost":3,"cooldown_rounds":0},{"name":"Micro-Expression Analysis","description":"Détecte les mensonges par observation.","spirituality_cost":2,"cooldown_rounds":0}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Telepathist","abilities":[{"name":"Telepathy","description":"Lit les pensées actives d''une cible rapprochée.","spirituality_cost":10,"cooldown_rounds":1},{"name":"Mental Message","description":"Envoie un message télépathique.","spirituality_cost":5,"cooldown_rounds":0}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Psychiatrist","abilities":[{"name":"Psychic Healing","description":"Guérit les traumatismes mentaux.","spirituality_cost":15,"cooldown_rounds":3},{"name":"Mental Fortification","description":"Renforce la défense psychique d''un allié.","spirituality_cost":12,"cooldown_rounds":0}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Hypnotist","abilities":[{"name":"Hypnosis","description":"Hypnotise une cible pour implanter des suggestions.","spirituality_cost":35,"cooldown_rounds":3},{"name":"Illusion Weaving","description":"Crée des illusions multi-sensorielles.","spirituality_cost":30,"cooldown_rounds":2}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Dreamwalker","abilities":[{"name":"Dream Entry","description":"Pénètre dans les rêves d''une cible.","spirituality_cost":60,"cooldown_rounds":5},{"name":"Nightmare Projection","description":"Projette des cauchemars terrifiants.","spirituality_cost":50,"cooldown_rounds":3}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Manipulator","abilities":[{"name":"Mass Manipulation","description":"Manipule les émotions d''une foule.","spirituality_cost":100,"cooldown_rounds":5},{"name":"Memory Rewrite","description":"Ou réécrit un souvenir spécifique.","spirituality_cost":120,"cooldown_rounds":8}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"Dream Weaver","abilities":[{"name":"Dream World Creation","description":"Crée un monde de rêve persistant.","spirituality_cost":250,"cooldown_rounds":15},{"name":"Mass Mind Control","description":"Domine les esprits de dizaines de personnes.","spirituality_cost":200,"cooldown_rounds":10}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Discerner","abilities":[{"name":"Absolute Perception","description":"Perçoit toute vérité et mensonge.","spirituality_cost":400,"cooldown_rounds":0},{"name":"Mental Domain","description":"Domaine de contrôle mental absolu.","spirituality_cost":450,"cooldown_rounds":0}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"Author","abilities":[{"name":"Reality Writing","description":"Écrit la réalité comme un récit.","spirituality_cost":800,"cooldown_rounds":0},{"name":"Character Creation","description":"Crée des êtres à partir de la pensée.","spirituality_cost":700,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"Visionary","abilities":[{"name":"Divinité — God Almighty","description":"Puissance divine sur l''esprit, les rêves et la réalité.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- 5 — Voie du Soleil
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  5,
  $$Voie du Soleil$$,
  $$Dieu Tout-Puissant (God Almighty)$$,
  $$Lumière, Guérison, Purification, Justice$$,
  '#FFD700',
  ARRAY[4, 6, 7, 8],
  $$Porteurs de lumière divine, guérisseurs et purificateurs du mal. La voie du Dieu Soleil Éternel.$$,
  '[{"level":9,"name":"Bard","abilities":[{"name":"Holy Song","description":"Chant sacré qui apaise et guérit légèrement.","spirituality_cost":3,"cooldown_rounds":0},{"name":"Light Spark","description":"Émet une lumière douce repoussant les ténèbres.","spirituality_cost":2,"cooldown_rounds":0}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Light Suppliant","abilities":[{"name":"Holy Light","description":"Rayon de lumière purificatrice.","spirituality_cost":10,"cooldown_rounds":1},{"name":"Minor Heal","description":"Soins des blessures légères.","spirituality_cost":8,"cooldown_rounds":2}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Solar High Priest","abilities":[{"name":"Purification","description":"Dissipe les malédictions et corruptions.","spirituality_cost":18,"cooldown_rounds":3},{"name":"Sacred Flame","description":"Flamme sacrée qui brûle le mal.","spirituality_cost":20,"cooldown_rounds":2}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Notary","abilities":[{"name":"Divine Contract","description":"Crée un contrat inviolable au nom de la lumière.","spirituality_cost":35,"cooldown_rounds":5},{"name":"Light Shield","description":"Bouclier de lumière protecteur.","spirituality_cost":30,"cooldown_rounds":3}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Priest of Light","abilities":[{"name":"Mass Healing","description":"Soins de zone pour tous les alliés.","spirituality_cost":60,"cooldown_rounds":5},{"name":"Resurrection Minor","description":"Ramène un allié mort depuis peu.","spirituality_cost":80,"cooldown_rounds":20}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Unshadowed","abilities":[{"name":"Shadowless Form","description":"Corps de pure lumière, intangible.","spirituality_cost":100,"cooldown_rounds":5},{"name":"Sun Strike","description":"Frappe solaire dévastatrice.","spirituality_cost":120,"cooldown_rounds":3}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"Justice Mentor","abilities":[{"name":"Light of Justice","description":"Pilier solaire purificateur sur une zone.","spirituality_cost":250,"cooldown_rounds":10},{"name":"Resurrection Major","description":"Ramène un mort depuis moins de 24h.","spirituality_cost":300,"cooldown_rounds":30}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Lightseeker","abilities":[{"name":"Eternal Light","description":"Lumière éternelle dans son domaine.","spirituality_cost":400,"cooldown_rounds":0},{"name":"Light Embodiment","description":"Devient un être de pure lumière.","spirituality_cost":450,"cooldown_rounds":0}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"White Angel","abilities":[{"name":"Angel Authority","description":"Autorité angélique de lumière et de guérison.","spirituality_cost":800,"cooldown_rounds":0},{"name":"Holy Purge","description":"Purification à l''échelle d''une ville.","spirituality_cost":700,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"Sun","abilities":[{"name":"Divinité — Sun","description":"Puissance divine absolue sur la lumière et la guérison.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- 6 — Voie du Tyran
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  6,
  $$Voie du Tyran$$,
  $$Dieu Tout-Puissant (God Almighty)$$,
  $$Tempête, Océan, Foudre, Domination$$,
  '#1A3A5C',
  ARRAY[4, 5, 7, 8],
  $$Maîtres des tempêtes et des océans, incarnation de la puissance brute. Les elfes descendent de cette voie.$$,
  '[{"level":9,"name":"Sailor","abilities":[{"name":"Sea Sense","description":"Sens de l''orientation en mer et prévision météo.","spirituality_cost":2,"cooldown_rounds":0},{"name":"Aquatic Adaptation","description":"Résistance aux effets marins, nage améliorée.","spirituality_cost":2,"cooldown_rounds":0}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Folk of Rage","abilities":[{"name":"Wind Control","description":"Manipule les courants d''air.","spirituality_cost":8,"cooldown_rounds":0},{"name":"Lightning Strike","description":"Décharge électrique ciblée.","spirituality_cost":10,"cooldown_rounds":2}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Seafarer","abilities":[{"name":"Water Breathing","description":"Respire sous l''eau indéfiniment.","spirituality_cost":5,"cooldown_rounds":0},{"name":"Water Manipulation","description":"Contrôle l''eau dans la zone.","spirituality_cost":18,"cooldown_rounds":2}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Wind-blessed","abilities":[{"name":"Flight","description":"Vol par manipulation des vents.","spirituality_cost":30,"cooldown_rounds":0},{"name":"Thunder Bolt","description":"Foudre dirigée sur un ennemi.","spirituality_cost":35,"cooldown_rounds":2}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Ocean Songster","abilities":[{"name":"Tsunami","description":"Déclenche un mur d''eau dévastateur.","spirituality_cost":70,"cooldown_rounds":10},{"name":"Storm Domain","description":"Invoque une tempête localisée.","spirituality_cost":60,"cooldown_rounds":8}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Cataclysmic Interrer","abilities":[{"name":"Sea Monster Summoning","description":"Invoque des créatures marines géantes.","spirituality_cost":120,"cooldown_rounds":10},{"name":"Lightning Domain","description":"Zone de foudre permanente.","spirituality_cost":100,"cooldown_rounds":8}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"Sea King","abilities":[{"name":"Ocean Mastery","description":"Contrôle un océan entier.","spirituality_cost":250,"cooldown_rounds":15},{"name":"Divine Lightning","description":"Foudre divine inévitable.","spirituality_cost":200,"cooldown_rounds":10}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Calamity","abilities":[{"name":"Storm Authority","description":"Contrôle total sur les phénomènes météorologiques.","spirituality_cost":450,"cooldown_rounds":0},{"name":"Absolute Domination","description":"Force toute créature à se soumettre.","spirituality_cost":400,"cooldown_rounds":0}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"Thunder God","abilities":[{"name":"Thunder Divinity","description":"Autorité divine de foudre et de tempête.","spirituality_cost":800,"cooldown_rounds":0},{"name":"Ocean Sovereignty","description":"Souveraineté sur tous les océans.","spirituality_cost":700,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"Tyrant","abilities":[{"name":"Divinité — Tyrant","description":"Puissance divine absolue sur les tempêtes et l''océan.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- 7 — Voie de la Tour Blanche
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  7,
  $$Voie de la Tour Blanche$$,
  $$Dieu Tout-Puissant (God Almighty)$$,
  $$Connaissance, Logique, Raisonnement, Sagesse$$,
  '#E8E8E8',
  ARRAY[4, 5, 6, 8],
  $$Esprits analytiques, détectives et érudits capables de percer tout mystère par la raison.$$,
  '[{"level":9,"name":"Reader","abilities":[{"name":"Speed Reading","description":"Lit et mémorise instantanément un document.","spirituality_cost":2,"cooldown_rounds":0},{"name":"Knowledge Detection","description":"Perçoit les informations cachées.","spirituality_cost":3,"cooldown_rounds":0}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Student of Ratiocination","abilities":[{"name":"Logical Deduction","description":"Déduit des conclusions à partir d''indices.","spirituality_cost":8,"cooldown_rounds":0},{"name":"Enhanced Memory","description":"Mémoire photographique parfaite.","spirituality_cost":5,"cooldown_rounds":0}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Detective","abilities":[{"name":"Crime Scene Reading","description":"Reconstitue une scène par les traces laissées.","spirituality_cost":15,"cooldown_rounds":0},{"name":"Danger Intuition","description":"Prémonition instinctive des menaces.","spirituality_cost":12,"cooldown_rounds":1}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Polymath","abilities":[{"name":"Universal Knowledge","description":"Maîtrise de nombreux domaines de savoir.","spirituality_cost":30,"cooldown_rounds":0},{"name":"Analytical Strike","description":"Identifie et exploite la faiblesse exacte d''un ennemi.","spirituality_cost":35,"cooldown_rounds":3}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Mysticism Magister","abilities":[{"name":"Ritual Mastery","description":"Exécute des rituels complexes sans erreur.","spirituality_cost":60,"cooldown_rounds":5},{"name":"Knowledge Network","description":"Accède à une base de connaissances mystiques.","spirituality_cost":50,"cooldown_rounds":3}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Prophet","abilities":[{"name":"Prophecy","description":"Prédit des événements futurs avec précision.","spirituality_cost":100,"cooldown_rounds":10},{"name":"Truth Sight","description":"Perçoit la vérité derrière toute illusion.","spirituality_cost":80,"cooldown_rounds":3}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"Cognizer","abilities":[{"name":"Omniscience Thématique","description":"Connaît tout sur un sujet donné.","spirituality_cost":250,"cooldown_rounds":15},{"name":"Logic Enforcement","description":"Impose la logique dans une zone, annulant les illusions.","spirituality_cost":200,"cooldown_rounds":10}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Wisdom Angel","abilities":[{"name":"Absolute Wisdom","description":"La réponse à toute question est connue.","spirituality_cost":450,"cooldown_rounds":0},{"name":"Mind Fortress","description":"Esprit impénétrable et irréfutable.","spirituality_cost":400,"cooldown_rounds":0}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"Omniscient Eye","abilities":[{"name":"Omniscience","description":"Perception totale de la réalité.","spirituality_cost":800,"cooldown_rounds":0},{"name":"Wisdom Authority","description":"Autorité divine sur le savoir.","spirituality_cost":700,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"White Tower","abilities":[{"name":"Divinité — White Tower","description":"Puissance divine absolue sur la connaissance et la sagesse.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- 8 — Voie du Pendu
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  8,
  $$Voie du Pendu$$,
  $$Dieu Tout-Puissant (God Almighty)$$,
  $$Secrets, Ombres, Malédictions, Sacrifice$$,
  '#800080',
  ARRAY[4, 5, 6, 7],
  $$La voie de ceux qui gardent les secrets et marchent entre la lumière et les ténèbres. Les Rose Bishops servent souvent le Dieu Caché.$$,
  '[{"level":9,"name":"Secrets Suppliant","abilities":[{"name":"Secret Perception","description":"Perçoit les secrets les mieux gardés.","spirituality_cost":3,"cooldown_rounds":0},{"name":"Dark Vision","description":"Voit dans l''obscurité totale.","spirituality_cost":2,"cooldown_rounds":0}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Listener","abilities":[{"name":"Eavesdrop","description":"Entend les conversations à distance.","spirituality_cost":8,"cooldown_rounds":1},{"name":"Whisper Sending","description":"Envoie un message furtif à une cible.","spirituality_cost":5,"cooldown_rounds":0}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Shadow Ascetic","abilities":[{"name":"Shadow Blend","description":"Se dissout dans les ombres, devenant invisible.","spirituality_cost":18,"cooldown_rounds":2},{"name":"Corruption Sense","description":"Détecte la corruption et le mal environnant.","spirituality_cost":12,"cooldown_rounds":0}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Rose Bishop","abilities":[{"name":"Spirit Summoning","description":"Invoque et lie des esprits.","spirituality_cost":35,"cooldown_rounds":5},{"name":"Soul Drain","description":"Absorbe de l''énergie spirituelle d''une cible.","spirituality_cost":30,"cooldown_rounds":3}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Shepherd","abilities":[{"name":"Spirit Flock","description":"Commande un troupeau d''esprits liés.","spirituality_cost":60,"cooldown_rounds":5},{"name":"Soul Absorption","description":"Absorbe l''âme d''un mort récent.","spirituality_cost":70,"cooldown_rounds":8}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Black Knight","abilities":[{"name":"Shadow Army","description":"Invoque des guerriers d''ombre.","spirituality_cost":120,"cooldown_rounds":8},{"name":"Curse of Darkness","description":"Maudit une cible, drainant ses forces.","spirituality_cost":100,"cooldown_rounds":5}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"Trinity Templar","abilities":[{"name":"Trinity Form","description":"Existe en trois incarnations simultanées.","spirituality_cost":250,"cooldown_rounds":15},{"name":"Holy Corruption","description":"Mélange lumière et ténèbres en une force unique.","spirituality_cost":200,"cooldown_rounds":10}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Profane Presbyter","abilities":[{"name":"Dark Divinity","description":"Puissance sacrée-profane.","spirituality_cost":450,"cooldown_rounds":0},{"name":"Soul Sovereignty","description":"Contrôle absolu sur les âmes de son domaine.","spirituality_cost":400,"cooldown_rounds":0}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"Dark Angel","abilities":[{"name":"Angel of Secrets","description":"Autorité angélique sur les secrets et les ombres.","spirituality_cost":800,"cooldown_rounds":0},{"name":"Absolute Concealment","description":"Dissimule n''importe quoi de l''existence même.","spirituality_cost":700,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"Hanged Man","abilities":[{"name":"Divinité — Hanged Man","description":"Puissance divine absolue sur les secrets et les ombres.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- 9 — Voie des Ténèbres
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  9,
  $$Voie des Ténèbres$$,
  $$La Déesse Semperternelle (Evernight Goddess)$$,
  $$Nuit, Sommeil, Cauchemars, Concealment$$,
  '#1A1A2E',
  ARRAY[10, 11, 15, 16],
  $$Les enfants de la nuit éternelle, gardiens du sommeil et maîtres des cauchemars. La voie de la Déesse Semperternelle.$$,
  '[{"level":9,"name":"Sleepless","abilities":[{"name":"Night Vision","description":"Voit dans l''obscurité totale.","spirituality_cost":2,"cooldown_rounds":0},{"name":"Vigilance","description":"Ne peut être surpris, perçoit les menaces nocturnes.","spirituality_cost":3,"cooldown_rounds":0}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Midnight Poet","abilities":[{"name":"Lullaby","description":"Chant qui endort les cibles.","spirituality_cost":8,"cooldown_rounds":2},{"name":"Shadow Step","description":"Se déplace d''ombre en ombre.","spirituality_cost":10,"cooldown_rounds":1}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Nightmare","abilities":[{"name":"Nightmare Projection","description":"Projette des cauchemars sur une cible.","spirituality_cost":18,"cooldown_rounds":3},{"name":"Fear Aura","description":"Aura de terreur qui fait fuir les faibles d''esprit.","spirituality_cost":15,"cooldown_rounds":5}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Soul Assurer","abilities":[{"name":"Soul Protection","description":"Protège une âme contre les attaques spirituelles.","spirituality_cost":30,"cooldown_rounds":5},{"name":"Dream Walking","description":"Entre dans les rêves d''autrui.","spirituality_cost":35,"cooldown_rounds":3}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Spirit Warlock","abilities":[{"name":"Spirit Control","description":"Contrôle et commande des esprits.","spirituality_cost":60,"cooldown_rounds":5},{"name":"Darkness Domain","description":"Zone de ténèbres impénétrables.","spirituality_cost":70,"cooldown_rounds":8}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Nightwatcher","abilities":[{"name":"Night Authority","description":"Commande l''obscurité dans un large rayon.","spirituality_cost":100,"cooldown_rounds":5},{"name":"Concealment Field","description":"Cache tout dans une zone des sens et de la divination.","spirituality_cost":120,"cooldown_rounds":8}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"Horror Bishop","abilities":[{"name":"Domain of Nightmares","description":"Crée un domaine de cauchemars persistant.","spirituality_cost":250,"cooldown_rounds":15},{"name":"True Darkness","description":"Ténèbres qui dévorent la lumière elle-même.","spirituality_cost":200,"cooldown_rounds":10}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Servant of Concealment","abilities":[{"name":"Absolute Night","description":"Nuit éternelle dans son domaine.","spirituality_cost":450,"cooldown_rounds":0},{"name":"Soul Dominion","description":"Contrôle total sur les âmes et les esprits.","spirituality_cost":400,"cooldown_rounds":0}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"Knight of Misfortune","abilities":[{"name":"Misfortune Authority","description":"L''infortune frappe tous les ennemis.","spirituality_cost":800,"cooldown_rounds":0},{"name":"Eternal Night","description":"La nuit règne en permanence.","spirituality_cost":700,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"Darkness","abilities":[{"name":"Divinité — Eternal Darkness","description":"Puissance divine sur la nuit, le sommeil et les ténèbres.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- 10 — Voie de la Mort
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  10,
  $$Voie de la Mort$$,
  $$La Déesse Semperternelle (Evernight Goddess)$$,
  $$Mort, Esprits, Passage, Nécromancie$$,
  '#2D2D2D',
  ARRAY[9, 11],
  $$Ceux qui maîtrisent la frontière entre la vie et la mort, guides des âmes et gardiens des défunts.$$,
  '[{"level":9,"name":"Corpse Collector","abilities":[{"name":"Corpse Sense","description":"Perçoit la présence de cadavres et d''esprits.","spirituality_cost":2,"cooldown_rounds":0},{"name":"Death Resistance","description":"Résistance aux effets nécrotiques.","spirituality_cost":3,"cooldown_rounds":0}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Gravedigger","abilities":[{"name":"Undead Animation","description":"Anime un cadavre comme serviteur temporaire.","spirituality_cost":10,"cooldown_rounds":5},{"name":"Death Aura","description":"Réduit la vitalité des ennemis proches.","spirituality_cost":8,"cooldown_rounds":3}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Spirit Medium","abilities":[{"name":"Séance","description":"Communique avec les esprits des défunts.","spirituality_cost":15,"cooldown_rounds":5},{"name":"Spirit Vision","description":"Perçoit le monde spirituel clairement.","spirituality_cost":12,"cooldown_rounds":0}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Spirit Guide","abilities":[{"name":"Spirit Channeling","description":"Canalise la puissance d''un esprit.","spirituality_cost":35,"cooldown_rounds":5},{"name":"Death Ward","description":"Protège contre la mort pendant un temps limité.","spirituality_cost":30,"cooldown_rounds":8}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Gatekeeper","abilities":[{"name":"Gate of Death","description":"Ouvre un passage vers le Royaume des Morts.","spirituality_cost":60,"cooldown_rounds":8},{"name":"Undead Army","description":"Relève plusieurs cadavres comme guerriers.","spirituality_cost":70,"cooldown_rounds":10}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Undying","abilities":[{"name":"Immortality","description":"Ne peut être tué par des moyens normaux.","spirituality_cost":120,"cooldown_rounds":0},{"name":"Death Zone","description":"Zone où la mort s''installe naturellement.","spirituality_cost":100,"cooldown_rounds":10}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"Ferryman","abilities":[{"name":"Soul Transport","description":"Transporte les âmes entre les mondes.","spirituality_cost":250,"cooldown_rounds":10},{"name":"Death Authority","description":"Commande sur la mort dans une zone.","spirituality_cost":200,"cooldown_rounds":12}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Death Consul","abilities":[{"name":"Dominion of Death","description":"Décide qui vit et meurt dans son domaine.","spirituality_cost":450,"cooldown_rounds":0},{"name":"Resurrection","description":"Ressuscite les morts à volonté.","spirituality_cost":400,"cooldown_rounds":0}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"Pale Emperor","abilities":[{"name":"Imperial Death","description":"Autorité impériale sur la mort elle-même.","spirituality_cost":800,"cooldown_rounds":0},{"name":"Underworld Gate","description":"Ouvre la porte du monde souterrain.","spirituality_cost":700,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"Death","abilities":[{"name":"Divinité — Death","description":"Puissance divine absolue sur la mort et les esprits.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- 11 — Voie du Géant du Crépuscule
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  11,
  $$Voie du Géant du Crépuscule$$,
  $$La Déesse Semperternelle (Evernight Goddess)$$,
  $$Combat, Force, Lumière du Crépuscule, Géants$$,
  '#CD853F',
  ARRAY[9, 10, 15, 16],
  $$Combattants nés dont le corps est une arme. Les géants descendent de cette voie. Liée au crépuscule entre lumière et ténèbres.$$,
  '[{"level":9,"name":"Warrior","abilities":[{"name":"Enhanced Physique","description":"Force et endurance surhumaines.","spirituality_cost":2,"cooldown_rounds":0},{"name":"Weapon Mastery","description":"Maîtrise instinctive de toutes les armes.","spirituality_cost":2,"cooldown_rounds":0}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Pugilist","abilities":[{"name":"Iron Fist","description":"Poings aussi durs que le métal.","spirituality_cost":8,"cooldown_rounds":1},{"name":"Combat Instinct","description":"Réflexes de combat surnaturels.","spirituality_cost":5,"cooldown_rounds":0}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Weapon Master","abilities":[{"name":"Blade Dance","description":"Série d''attaques rapides impossibles à suivre.","spirituality_cost":18,"cooldown_rounds":3},{"name":"Steel Body","description":"Peau aussi résistante que l''acier.","spirituality_cost":15,"cooldown_rounds":5}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Dawn Paladin","abilities":[{"name":"Light of Dawn","description":"Lumière crépusculaire qui renforce et guérit.","spirituality_cost":35,"cooldown_rounds":3},{"name":"Giant Strength","description":"Force de géant, capacité de croître en taille.","spirituality_cost":30,"cooldown_rounds":5}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Guardian","abilities":[{"name":"Absolute Defense","description":"Bouclier impénétrable temporaire.","spirituality_cost":60,"cooldown_rounds":8},{"name":"Battle Aura","description":"Aura qui renforce tous les alliés proches.","spirituality_cost":50,"cooldown_rounds":5}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Demon Hunter","abilities":[{"name":"Demon Slaying","description":"Dégâts majorés contre les créatures du mal.","spirituality_cost":100,"cooldown_rounds":3},{"name":"Holy Armament","description":"Arme imprégnée de puissance sacrée.","spirituality_cost":120,"cooldown_rounds":5}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"Silver Knight","abilities":[{"name":"Silver Radiance","description":"Aura d''argent purificatrice et dévastatrice.","spirituality_cost":250,"cooldown_rounds":10},{"name":"Giant Transformation","description":"Devient un géant de plusieurs mètres.","spirituality_cost":200,"cooldown_rounds":8}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Glory","abilities":[{"name":"Glorious Form","description":"Incarnation de la gloire au combat.","spirituality_cost":450,"cooldown_rounds":0},{"name":"Twilight Authority","description":"Commande le crépuscule entre jour et nuit.","spirituality_cost":400,"cooldown_rounds":0}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"Hand of God","abilities":[{"name":"Divine Might","description":"Puissance de frappe divine.","spirituality_cost":800,"cooldown_rounds":0},{"name":"Giant Sovereignty","description":"Souveraineté sur les géants.","spirituality_cost":700,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"Twilight Giant","abilities":[{"name":"Divinité — Twilight Giant","description":"Puissance divine sur le combat, les géants et le crépuscule.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- 12 — Voie de la Démone
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  12,
  $$Voie de la Démone$$,
  $$Calamité de la Destruction$$,
  $$Assassinat, Séduction, Affliction, Féminité$$,
  '#DC143C',
  ARRAY[13, 9, 10, 11],
  $$La voie de la face féminine du Créateur Originel. Chaque Beyonder femelle à partir de Séquence 7 voit son genre forcé en femme. Maîtres de l'assassinat, de la séduction et des calamités.$$,
  '[{"level":9,"name":"Assassin","abilities":[{"name":"Stealth","description":"Déplacement furtif et silencieux.","spirituality_cost":3,"cooldown_rounds":0},{"name":"Lethal Strike","description":"Attaque surprise avec dégâts critiques.","spirituality_cost":5,"cooldown_rounds":2}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Instigator","abilities":[{"name":"Provocation","description":"Pousse une cible à agir impulsivement.","spirituality_cost":8,"cooldown_rounds":2},{"name":"Hidden Blade","description":"Arme dissimulée indétectable.","spirituality_cost":10,"cooldown_rounds":1}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Witch","abilities":[{"name":"Hex","description":"Lance une malédiction affaiblissante.","spirituality_cost":18,"cooldown_rounds":3},{"name":"Bewitching","description":"Charme surnaturel qui manipule les cibles.","spirituality_cost":15,"cooldown_rounds":5}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Pleasure","abilities":[{"name":"Ecstasy","description":"La cible est submergée par le plaisir, paralysée.","spirituality_cost":35,"cooldown_rounds":3},{"name":"Pain Transfer","description":"Transfère sa douleur à un ennemi.","spirituality_cost":30,"cooldown_rounds":2}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Affliction","abilities":[{"name":"Disease Spread","description":"Propage des maux et des afflictions.","spirituality_cost":60,"cooldown_rounds":5},{"name":"Calamity Lightning","description":"Foudre de destruction ciblée.","spirituality_cost":70,"cooldown_rounds":3}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Despair","abilities":[{"name":"Aura of Despair","description":"Zone de désespoir absolu.","spirituality_cost":120,"cooldown_rounds":8},{"name":"Natural Disaster","description":"Provoque une catastrophe naturelle localisée.","spirituality_cost":100,"cooldown_rounds":10}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"Unaging","abilities":[{"name":"Eternal Youth","description":"Jeunesse éternelle et immunité au vieillissement.","spirituality_cost":200,"cooldown_rounds":0},{"name":"Catastrophe Chain","description":"Enchaîne les catastrophes en cascade.","spirituality_cost":250,"cooldown_rounds":12}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Catastrophe","abilities":[{"name":"Calamity Authority","description":"Commande aux calamités et destructions.","spirituality_cost":450,"cooldown_rounds":0},{"name":"Demoness Form","description":"Forme de démone d''une beauté et d''un pouvoir terrifiants.","spirituality_cost":400,"cooldown_rounds":0}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"Apocalypse","abilities":[{"name":"Apocalypse Authority","description":"Provoque l''Apocalypse.","spirituality_cost":800,"cooldown_rounds":0},{"name":"Absolute Destruction","description":"Destruction totale dans une zone.","spirituality_cost":700,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"Demoness","abilities":[{"name":"Divinité — Calamity of Destruction","description":"Puissance divine sur la destruction et les calamités.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- 13 — Voie du Prêtre Rouge
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  13,
  $$Voie du Prêtre Rouge$$,
  $$Calamité de la Destruction$$,
  $$Guerre, Feu, Chasse, Masculinité$$,
  '#8B0000',
  ARRAY[12, 9, 10, 11],
  $$La voie de la face masculine du Créateur Originel. Masculinité forcée à partir de Séquence 4. Maîtres de la guerre, du feu et de la conquête.$$,
  '[{"level":9,"name":"Hunter","abilities":[{"name":"Tracking","description":"Suit une piste vieille de 48h.","spirituality_cost":2,"cooldown_rounds":0},{"name":"Trap Setting","description":"Pose des pièges efficaces.","spirituality_cost":3,"cooldown_rounds":0}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Provoker","abilities":[{"name":"Taunt","description":"Force une cible à attaquer le lanceur.","spirituality_cost":8,"cooldown_rounds":2},{"name":"Intimidation","description":"Paralyse un ennemi par la peur.","spirituality_cost":10,"cooldown_rounds":3}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Pyromaniac","abilities":[{"name":"Fire Control","description":"Manipule et invoque des flammes.","spirituality_cost":18,"cooldown_rounds":1},{"name":"Explosive Craft","description":"Crée des explosifs améliorés.","spirituality_cost":15,"cooldown_rounds":3}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Conspirer","abilities":[{"name":"War Planning","description":"Plans tactiques qui s''exécutent parfaitement.","spirituality_cost":35,"cooldown_rounds":5},{"name":"Network of Spies","description":"Réseau d''espions actif.","spirituality_cost":30,"cooldown_rounds":8}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Reaper","abilities":[{"name":"Death Blow","description":"Frappe fatale, dégâts massifs.","spirituality_cost":60,"cooldown_rounds":3},{"name":"Battlefield Dominance","description":"Aura de combat qui renforce les alliés.","spirituality_cost":70,"cooldown_rounds":5}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Iron-blooded Knight","abilities":[{"name":"Iron Will","description":"Volonté inflexible, immunité aux effets mentaux.","spirituality_cost":100,"cooldown_rounds":0},{"name":"Blood Rage","description":"Force décuplée alimentée par le sang.","spirituality_cost":120,"cooldown_rounds":5}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"War Bishop","abilities":[{"name":"Holy War","description":"Bénit une armée, décuplant sa puissance.","spirituality_cost":250,"cooldown_rounds":15},{"name":"Fire Domain","description":"Domaine de feu dévastateur.","spirituality_cost":200,"cooldown_rounds":10}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Weather Warlock","abilities":[{"name":"Weather Mastery","description":"Contrôle total de la météo.","spirituality_cost":450,"cooldown_rounds":0},{"name":"Cataclysm","description":"Provoque des catastrophes naturelles à volonté.","spirituality_cost":400,"cooldown_rounds":0}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"Conqueror","abilities":[{"name":"Conquest Authority","description":"Autorité de conquête irrésistible.","spirituality_cost":800,"cooldown_rounds":0},{"name":"Total War","description":"Guerre totale à l''échelle d''un continent.","spirituality_cost":700,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"Red Priest","abilities":[{"name":"Divinité — Red Priest","description":"Puissance divine sur la guerre, le feu et la masculinité.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- 14 — Voie de l'Ermite
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  14,
  $$Voie de l'Ermite$$,
  $$Démon de la Connaissance$$,
  $$Mystères, Astrologie, Magie des Constellations$$,
  '#4B0082',
  ARRAY[15],
  $$Explorateurs des mystères cosmiques, maîtres de l'astrologie et de la magie des étoiles.$$,
  '[{"level":9,"name":"Mystery Pryer","abilities":[{"name":"Mystery Detection","description":"Perçoit les phénomènes surnaturels.","spirituality_cost":3,"cooldown_rounds":0},{"name":"Rune Reading","description":"Interprète les runes et symboles mystiques.","spirituality_cost":2,"cooldown_rounds":0}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Melee Scholar","abilities":[{"name":"Mystic Combat","description":"Combine savoir mystique et combat.","spirituality_cost":10,"cooldown_rounds":1},{"name":"Spell Defense","description":"Résistance accrue aux sorts.","spirituality_cost":8,"cooldown_rounds":0}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Warlock","abilities":[{"name":"Spell Weaving","description":"Tisse des sorts complexes.","spirituality_cost":18,"cooldown_rounds":2},{"name":"Familiar Bond","description":"Lie un esprit comme familier.","spirituality_cost":15,"cooldown_rounds":5}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Scrolls Professor","abilities":[{"name":"Scroll Crafting","description":"Crée des parchemins de sort puissants.","spirituality_cost":35,"cooldown_rounds":5},{"name":"Ancient Knowledge","description":"Accède à des savoirs anciens oubliés.","spirituality_cost":30,"cooldown_rounds":3}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Constellations Master","abilities":[{"name":"Star Magic","description":"Invoque la puissance des constellations.","spirituality_cost":60,"cooldown_rounds":5},{"name":"Cosmic Divination","description":"Divination par les étoiles, très précise.","spirituality_cost":70,"cooldown_rounds":8}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Mysticologist","abilities":[{"name":"Mystical Domain","description":"Zone de magie amplifiée.","spirituality_cost":100,"cooldown_rounds":5},{"name":"Reality Perception","description":"Perçoit les couches cachées de la réalité.","spirituality_cost":120,"cooldown_rounds":5}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"Clairvoyant","abilities":[{"name":"True Sight","description":"Voit à travers toute illusion et dissimulation.","spirituality_cost":250,"cooldown_rounds":10},{"name":"Cosmic Connection","description":"Se connecte aux forces cosmiques.","spirituality_cost":200,"cooldown_rounds":8}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Sage","abilities":[{"name":"Wisdom Beyond Mortal","description":"Sagesse transcendant la compréhension humaine.","spirituality_cost":450,"cooldown_rounds":0},{"name":"Star Authority","description":"Commande aux astres.","spirituality_cost":400,"cooldown_rounds":0}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"Knowledge Emperor","abilities":[{"name":"Knowledge Sovereignty","description":"Souveraineté sur tout le savoir.","spirituality_cost":800,"cooldown_rounds":0},{"name":"Imperial Decree","description":"Décret impérial qui altère la réalité.","spirituality_cost":700,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"Hermit","abilities":[{"name":"Divinité — Demon of Knowledge","description":"Puissance divine sur les mystères et la connaissance cosmique.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- 15 — Voie du Parangon
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  15,
  $$Voie du Parangon$$,
  $$Démon de la Connaissance$$,
  $$Science, Artisanat, Alchimie, Astronomie$$,
  '#B87333',
  ARRAY[14],
  $$Inventeurs, artisans et alchimistes, maîtres de la science et de la création.$$,
  '[{"level":9,"name":"Savant","abilities":[{"name":"Quick Learning","description":"Apprend toute compétence deux fois plus vite.","spirituality_cost":2,"cooldown_rounds":0},{"name":"Mechanical Intuition","description":"Comprend les mécanismes instinctivement.","spirituality_cost":2,"cooldown_rounds":0}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Archaeologist","abilities":[{"name":"Relic Analysis","description":"Analyse l''histoire et les propriétés d''un artefact.","spirituality_cost":8,"cooldown_rounds":0},{"name":"Ancient Language","description":"Déchiffre les langues anciennes.","spirituality_cost":5,"cooldown_rounds":0}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Appraiser","abilities":[{"name":"True Value","description":"Identifie la vraie valeur et les propriétés de tout objet.","spirituality_cost":15,"cooldown_rounds":0},{"name":"Weakness Detection","description":"Détecte les faiblesses structurelles.","spirituality_cost":12,"cooldown_rounds":1}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Artisan","abilities":[{"name":"Master Crafting","description":"Fabrique des objets de qualité Beyonder.","spirituality_cost":35,"cooldown_rounds":5},{"name":"Enchantment","description":"Enchante des objets avec des propriétés surnaturelles.","spirituality_cost":30,"cooldown_rounds":5}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Astronomer","abilities":[{"name":"Celestial Reading","description":"Lit les messages dans les étoiles.","spirituality_cost":60,"cooldown_rounds":5},{"name":"Astral Calculation","description":"Calculs astronomiques prédisant les événements.","spirituality_cost":50,"cooldown_rounds":3}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Alchemist","abilities":[{"name":"Transmutation","description":"Transforme un matériau en un autre.","spirituality_cost":120,"cooldown_rounds":8},{"name":"Potion Mastery","description":"Création de potions surpuissantes.","spirituality_cost":100,"cooldown_rounds":5}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"Arcane Scholar","abilities":[{"name":"Reality Crafting","description":"Crée des artefacts altérant la réalité.","spirituality_cost":250,"cooldown_rounds":15},{"name":"Universal Knowledge","description":"Maîtrise tous les domaines de la science.","spirituality_cost":200,"cooldown_rounds":0}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Knowledge Magister","abilities":[{"name":"Scientific Authority","description":"La science obéit à sa volonté.","spirituality_cost":450,"cooldown_rounds":0},{"name":"Creation","description":"Peut créer n''importe quel objet.","spirituality_cost":400,"cooldown_rounds":0}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"Illuminator","abilities":[{"name":"Enlightenment","description":"Illumine l''esprit, conférant la compréhension totale.","spirituality_cost":800,"cooldown_rounds":0},{"name":"Artifact of God","description":"Crée des artefacts de niveau divin.","spirituality_cost":700,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"Paragon","abilities":[{"name":"Divinité — Paragon","description":"Puissance divine sur la science, l''artisanat et l''alchimie.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- 16 — Voie de la Roue de la Fortune
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  16,
  $$Voie de la Roue de la Fortune$$,
  $$Clé de Lumière (Key of Light)$$,
  $$Chance, Malchance, Chaos, Mercure$$,
  '#C0C0C0',
  ARRAY[]::integer[],
  $$La voie de la chance et de la malchance, du chaos maîtrisé. Seule voie de son groupe, elle est incompatible avec les autres groupes.$$,
  '[{"level":9,"name":"Monster","abilities":[{"name":"Monstrous Transformation","description":"Mutations physiques améliorant les capacités.","spirituality_cost":3,"cooldown_rounds":0},{"name":"Danger Sense","description":"Intuition du danger imminent.","spirituality_cost":2,"cooldown_rounds":0}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Robot","abilities":[{"name":"Mechanical Body","description":"Corps mécanique partiel, résistance accrue.","spirituality_cost":10,"cooldown_rounds":3},{"name":"Emotion Suppression","description":"Supprime les émotions, immunité aux illusions.","spirituality_cost":8,"cooldown_rounds":0}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Lucky One","abilities":[{"name":"Luck Manipulation","description":"La chance tourne en sa faveur.","spirituality_cost":18,"cooldown_rounds":2},{"name":"Disaster Avoidance","description":"Évite instinctivement les catastrophes.","spirituality_cost":15,"cooldown_rounds":0}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Calamity Priest","abilities":[{"name":"Bad Luck Curse","description":"Inflige la malchance à un ennemi.","spirituality_cost":35,"cooldown_rounds":3},{"name":"Fortune Reading","description":"Lit la fortune d''une personne.","spirituality_cost":30,"cooldown_rounds":5}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Winner","abilities":[{"name":"Always Win","description":"Gagne tout jeu de hasard et tout duel de chance.","spirituality_cost":60,"cooldown_rounds":5},{"name":"Fate Twist","description":"Tord le destin en sa faveur.","spirituality_cost":70,"cooldown_rounds":8}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Misfortune Mage","abilities":[{"name":"Misfortune Storm","description":"Tempête de malchance sur les ennemis.","spirituality_cost":120,"cooldown_rounds":8},{"name":"Fortune Shield","description":"La chance détourne les attaques.","spirituality_cost":100,"cooldown_rounds":5}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"Chaoswalker","abilities":[{"name":"Chaos Domain","description":"Zone où le hasard est absolu.","spirituality_cost":250,"cooldown_rounds":15},{"name":"Probability Collapse","description":"L''improbable devient certain.","spirituality_cost":200,"cooldown_rounds":10}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Soothsayer","abilities":[{"name":"Destiny Authority","description":"Commande au destin.","spirituality_cost":450,"cooldown_rounds":0},{"name":"Mercury Form","description":"Forme de mercure vivant, quasi-indestructible.","spirituality_cost":400,"cooldown_rounds":0}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"Snake of Mercury","abilities":[{"name":"Mercury Sovereignty","description":"Souveraineté sur le mercure et le chaos.","spirituality_cost":800,"cooldown_rounds":0},{"name":"Fate Weaving","description":"Tisse le destin à l''échelle mondiale.","spirituality_cost":700,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"Wheel of Fortune","abilities":[{"name":"Divinité — Key of Light","description":"Puissance divine sur la chance, le chaos et le mercure.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- 17 — Voie de la Mère
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  17,
  $$Voie de la Mère$$,
  $$Déesse de l'Origine (Goddess of Origin)$$,
  $$Nature, Guérison, Terre, Vie$$,
  '#2E7D32',
  ARRAY[18],
  $$La voie de la Mère Terre, protecteurs de la nature et guérisseurs. Changement de genre en femme à Séquence 2 et 0.$$,
  '[{"level":9,"name":"Planter","abilities":[{"name":"Accelerated Growth","description":"Accélère la croissance des plantes.","spirituality_cost":3,"cooldown_rounds":0},{"name":"Plant Communication","description":"Perçoit l''information stockée dans les plantes.","spirituality_cost":2,"cooldown_rounds":0}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Doctor","abilities":[{"name":"Healing Touch","description":"Guérit les blessures par contact.","spirituality_cost":10,"cooldown_rounds":2},{"name":"Disease Diagnosis","description":"Identifie toute maladie ou poison.","spirituality_cost":5,"cooldown_rounds":0}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Harvest Priest","abilities":[{"name":"Harvest Blessing","description":"Bénit une zone pour une récolte abondante.","spirituality_cost":18,"cooldown_rounds":5},{"name":"Nature Regeneration","description":"Régénère la nature dans une zone.","spirituality_cost":15,"cooldown_rounds":3}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Biologist","abilities":[{"name":"Biological Manipulation","description":"Manipule la biologie d''un être vivant.","spirituality_cost":35,"cooldown_rounds":3},{"name":"Evolution Catalyst","description":"Accélère ou dirige l''évolution.","spirituality_cost":30,"cooldown_rounds":5}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Druid","abilities":[{"name":"Beast Form","description":"Se transforme en animal géant.","spirituality_cost":60,"cooldown_rounds":5},{"name":"Nature Domain","description":"Zone de nature sauvage sous son contrôle.","spirituality_cost":70,"cooldown_rounds":8}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Ancient Alchemist","abilities":[{"name":"Life Elixir","description":"Crée un élixir qui guérit toute blessure.","spirituality_cost":120,"cooldown_rounds":10},{"name":"Biological Weapon","description":"Crée des armes biologiques dévastatrices.","spirituality_cost":100,"cooldown_rounds":8}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"Pallbearer","abilities":[{"name":"Death and Rebirth","description":"Contrôle le cycle de mort et de renaissance.","spirituality_cost":250,"cooldown_rounds":15},{"name":"Desolate Domain","description":"Zone de désolation qui consume la vie.","spirituality_cost":200,"cooldown_rounds":10}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Desolate Matriarch","abilities":[{"name":"Life Authority","description":"Autorité sur la vie elle-même.","spirituality_cost":450,"cooldown_rounds":0},{"name":"Earth Mother","description":"Commande à la terre et à la nature.","spirituality_cost":400,"cooldown_rounds":0}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"Naturewalker","abilities":[{"name":"Nature Sovereignty","description":"Souveraineté sur toute la nature.","spirituality_cost":800,"cooldown_rounds":0},{"name":"World Tree Connection","description":"Connexion à l''arbre-monde.","spirituality_cost":700,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"Mother","abilities":[{"name":"Divinité — Goddess of Origin","description":"Puissance divine sur la nature, la vie et la terre.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- 18 — Voie de la Lune
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  18,
  $$Voie de la Lune$$,
  $$Déesse de l'Origine (Goddess of Origin)$$,
  $$Potions, Sang, Transformation, Beauté$$,
  '#9370DB',
  ARRAY[17],
  $$La voie des apothicaires et des vampires (Sanguines). Changement de genre en femme à Séquence 1 et 0.$$,
  '[{"level":9,"name":"Apothecary","abilities":[{"name":"Potion Brewing","description":"Brasse des potions de base.","spirituality_cost":3,"cooldown_rounds":0},{"name":"Herb Knowledge","description":"Identifie les propriétés de toute plante.","spirituality_cost":2,"cooldown_rounds":0}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Beast Tamer","abilities":[{"name":"Animal Bond","description":"Lie un animal comme compagnon fidèle.","spirituality_cost":10,"cooldown_rounds":5},{"name":"Beast Communication","description":"Communique avec les animaux.","spirituality_cost":5,"cooldown_rounds":0}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Vampire","abilities":[{"name":"Blood Drain","description":"Absorbe le sang pour se régénérer.","spirituality_cost":18,"cooldown_rounds":2},{"name":"Night Sight","description":"Vision nocturne et sens améliorés.","spirituality_cost":10,"cooldown_rounds":0}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Potions Professor","abilities":[{"name":"Advanced Potions","description":"Crée des potions de haut niveau.","spirituality_cost":35,"cooldown_rounds":5},{"name":"Blood Magic","description":"Magie puissante alimentée par le sang.","spirituality_cost":30,"cooldown_rounds":3}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Scarlet Scholar","abilities":[{"name":"Sanguine Knowledge","description":"Savoir ancestral des Sanguines.","spirituality_cost":60,"cooldown_rounds":3},{"name":"Blood Manipulation","description":"Contrôle le sang des êtres vivants.","spirituality_cost":70,"cooldown_rounds":5}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Shaman King","abilities":[{"name":"Spirit Pact","description":"Pacte avec les esprits de la nature.","spirituality_cost":100,"cooldown_rounds":5},{"name":"Moonlight Magic","description":"Magie amplifiée par la lumière de la lune.","spirituality_cost":120,"cooldown_rounds":3}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"High Summoner","abilities":[{"name":"Greater Summoning","description":"Invoque des entités puissantes.","spirituality_cost":250,"cooldown_rounds":10},{"name":"Blood Ritual","description":"Rituels de sang aux effets dévastateurs.","spirituality_cost":200,"cooldown_rounds":8}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Life-Giver","abilities":[{"name":"Life Creation","description":"Crée la vie à partir de rien.","spirituality_cost":450,"cooldown_rounds":0},{"name":"Regeneration Authority","description":"Autorité sur la régénération.","spirituality_cost":400,"cooldown_rounds":0}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"Beauty Goddess","abilities":[{"name":"Divine Beauty","description":"Beauté divine qui charme tout être.","spirituality_cost":800,"cooldown_rounds":0},{"name":"Moon Authority","description":"Autorité sur la Lune et ses pouvoirs.","spirituality_cost":700,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"Moon","abilities":[{"name":"Divinité — Moon","description":"Puissance divine sur la lune, le sang et la beauté.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- 19 — Voie de l'Abysse
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  19,
  $$Voie de l'Abysse$$,
  $$Père des Démons (Father of Devils)$$,
  $$Démons, Péché, Désir, Corruption$$,
  '#0D0D0D',
  ARRAY[20],
  $$La voie des démons et des créatures de l'Abysse. Les démons et diables descendent de cette voie.$$,
  '[{"level":9,"name":"Criminal","abilities":[{"name":"Street Smarts","description":"Instinct de survie en milieu urbain.","spirituality_cost":2,"cooldown_rounds":0},{"name":"Dirty Fighting","description":"Bonus en combat improvisé.","spirituality_cost":3,"cooldown_rounds":0}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Unwinged Angel","abilities":[{"name":"Demonic Mutation","description":"Mutations corporelles augmentant les capacités.","spirituality_cost":10,"cooldown_rounds":3},{"name":"Intimidation Aura","description":"Aura qui terrorise les faibles.","spirituality_cost":8,"cooldown_rounds":2}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Serial Killer","abilities":[{"name":"Killing Instinct","description":"Instinct de tueur, repère les faiblesses.","spirituality_cost":18,"cooldown_rounds":2},{"name":"Fear Manifestation","description":"Projette la peur dans l''esprit des cibles.","spirituality_cost":15,"cooldown_rounds":3}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Devil","abilities":[{"name":"Devil Transformation","description":"Se transforme en Diable de grande puissance.","spirituality_cost":35,"cooldown_rounds":5},{"name":"Sin Exploitation","description":"Exploite les péchés de la cible pour la manipuler.","spirituality_cost":30,"cooldown_rounds":3}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Desire Apostle","abilities":[{"name":"Desire Manipulation","description":"Manipule les désirs des cibles.","spirituality_cost":60,"cooldown_rounds":5},{"name":"Corruption Spread","description":"Propage la corruption dans une zone.","spirituality_cost":70,"cooldown_rounds":8}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Demon","abilities":[{"name":"Demon Form","description":"Forme de démon majeur, puissance colossale.","spirituality_cost":120,"cooldown_rounds":8},{"name":"Sin Domain","description":"Zone de péché où les vices sont amplifiés.","spirituality_cost":100,"cooldown_rounds":5}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"Blatherer","abilities":[{"name":"Reality Corruption","description":"Corrompt la réalité par les mots.","spirituality_cost":250,"cooldown_rounds":10},{"name":"Abyssal Gate","description":"Ouvre un portail vers l''Abysse.","spirituality_cost":200,"cooldown_rounds":12}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Bloody Archduke","abilities":[{"name":"Blood Authority","description":"Autorité sur le sang et la violence.","spirituality_cost":450,"cooldown_rounds":0},{"name":"Demonic Army","description":"Commande une armée de démons.","spirituality_cost":400,"cooldown_rounds":0}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"Filthy Monarch","abilities":[{"name":"Sin Sovereignty","description":"Souveraineté sur le péché.","spirituality_cost":800,"cooldown_rounds":0},{"name":"Abyssal Dominion","description":"Règne sur l''Abysse.","spirituality_cost":700,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"Abyss","abilities":[{"name":"Divinité — Father of Devils","description":"Puissance divine sur les démons et l''Abysse.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- 20 — Voie de l'Enchaîné
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  20,
  $$Voie de l'Enchaîné$$,
  $$Père des Démons (Father of Devils)$$,
  $$Mutation, Silence, Malédiction, Chaînes$$,
  '#3D3D3D',
  ARRAY[19],
  $$La voie des prisonniers et des maudits. Les Mutants descendent de cette voie. Chaque avancement apporte un changement physique distinct.$$,
  '[{"level":9,"name":"Prisoner","abilities":[{"name":"Prison Sense","description":"Perçoit les restrictions et les enfermements.","spirituality_cost":2,"cooldown_rounds":0},{"name":"Escape Artist","description":"S''échappe de liens normaux.","spirituality_cost":3,"cooldown_rounds":0}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Lunatic","abilities":[{"name":"Madness Resistance","description":"Résistance à la folie.","spirituality_cost":8,"cooldown_rounds":0},{"name":"Berserk Strength","description":"Force décuplée en état de folie.","spirituality_cost":10,"cooldown_rounds":3}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Werewolf","abilities":[{"name":"Wolf Transformation","description":"Se transforme en loup-garou.","spirituality_cost":18,"cooldown_rounds":5},{"name":"Enhanced Senses","description":"Sens lupins surdéveloppés.","spirituality_cost":10,"cooldown_rounds":0}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Zombie","abilities":[{"name":"Undead Body","description":"Corps mort-vivant résistant aux dégâts.","spirituality_cost":30,"cooldown_rounds":0},{"name":"Regeneration","description":"Régénération corporelle continue.","spirituality_cost":35,"cooldown_rounds":5}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Wraith","abilities":[{"name":"Spectral Form","description":"Forme spectrale intangible.","spirituality_cost":60,"cooldown_rounds":5},{"name":"Soul Attack","description":"Attaque l''âme directement.","spirituality_cost":70,"cooldown_rounds":3}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Puppet","abilities":[{"name":"String Control","description":"Contrôle des marionnettes vivantes.","spirituality_cost":120,"cooldown_rounds":5},{"name":"Silent Prison","description":"Zone de silence absolu et d''emprisonnement.","spirituality_cost":100,"cooldown_rounds":8}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"Disciple of Silence","abilities":[{"name":"Absolute Silence","description":"Silence divin qui annule les sorts vocaux.","spirituality_cost":250,"cooldown_rounds":10},{"name":"Chain Binding","description":"Chaînes surnaturelles qui emprisonnent.","spirituality_cost":200,"cooldown_rounds":8}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Ancient Bane","abilities":[{"name":"Ancient Curse","description":"Malédiction ancienne dévastatrice.","spirituality_cost":450,"cooldown_rounds":0},{"name":"Mutation Authority","description":"Commande les mutations.","spirituality_cost":400,"cooldown_rounds":0}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"Abomination","abilities":[{"name":"Abomination Form","description":"Forme d''abomination transcendant la réalité.","spirituality_cost":800,"cooldown_rounds":0},{"name":"Chain Sovereignty","description":"Souveraineté sur les chaînes et les prisons.","spirituality_cost":700,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"Chained","abilities":[{"name":"Divinité — Chained","description":"Puissance divine sur les chaînes, le silence et la mutation.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- 21 — Voie de l'Empereur Noir
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  21,
  $$Voie de l'Empereur Noir$$,
  $$L'Anarchie (The Anarchy / Son of Chaos)$$,
  $$Corruption, Pouvoir, Anarchie, Lois Perverties$$,
  '#1C1C1C',
  ARRAY[22],
  $$La voie de ceux qui corrompent les lois et s'emparent du pouvoir par le chaos. L'opposé de la Voie du Justicier.$$,
  '[{"level":9,"name":"Lawyer","abilities":[{"name":"Legal Manipulation","description":"Exploite les failles des lois.","spirituality_cost":3,"cooldown_rounds":0},{"name":"Persuasion","description":"Argumentation convaincante surhumaine.","spirituality_cost":2,"cooldown_rounds":0}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Barbarian","abilities":[{"name":"Brute Force","description":"Force brute décuplée.","spirituality_cost":10,"cooldown_rounds":1},{"name":"Savage Resilience","description":"Résistance à la douleur.","spirituality_cost":8,"cooldown_rounds":0}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Briber","abilities":[{"name":"Corruption","description":"Corrompt une cible par des offres irrésistibles.","spirituality_cost":18,"cooldown_rounds":3},{"name":"Black Market","description":"Accès à des ressources interdites.","spirituality_cost":15,"cooldown_rounds":5}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Baron of Corruption","abilities":[{"name":"Network of Corruption","description":"Réseau de corruption étendu.","spirituality_cost":35,"cooldown_rounds":5},{"name":"Power Usurpation","description":"Vol de pouvoir et d''autorité.","spirituality_cost":30,"cooldown_rounds":3}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Mentor of Disorder","abilities":[{"name":"Chaos Seeding","description":"Sème le chaos et le désordre.","spirituality_cost":60,"cooldown_rounds":5},{"name":"Rebellion Incitement","description":"Incite les foules à la rébellion.","spirituality_cost":70,"cooldown_rounds":8}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Earl of the Fallen","abilities":[{"name":"Dark Authority","description":"Autorité sombre sur les corrompus.","spirituality_cost":120,"cooldown_rounds":8},{"name":"Fallen Army","description":"Armée de sbires déchus.","spirituality_cost":100,"cooldown_rounds":10}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"Frenzied Mage","abilities":[{"name":"Chaos Magic","description":"Magie chaotique imprévisible et puissante.","spirituality_cost":250,"cooldown_rounds":10},{"name":"Anarchy Domain","description":"Zone de pure anarchie.","spirituality_cost":200,"cooldown_rounds":12}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Duke of Entropy","abilities":[{"name":"Entropy Authority","description":"L''entropie obéit à sa volonté.","spirituality_cost":450,"cooldown_rounds":0},{"name":"Order Dissolution","description":"Dissout tout ordre dans une zone.","spirituality_cost":400,"cooldown_rounds":0}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"Prince of Abolition","abilities":[{"name":"Abolition","description":"Abolit les lois mêmes de la réalité.","spirituality_cost":800,"cooldown_rounds":0},{"name":"Imperial Corruption","description":"Corrompt les structures de pouvoir.","spirituality_cost":700,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"Black Emperor","abilities":[{"name":"Divinité — The Anarchy","description":"Puissance divine sur l''anarchie et la corruption.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- 22 — Voie du Justicier
INSERT INTO pathways (id, name, god_name, domain, color_hex, adjacent_pathway_ids, description, sequences)
VALUES (
  22,
  $$Voie du Justicier$$,
  $$L'Anarchie (The Anarchy / Son of Chaos)$$,
  $$Justice, Ordre, Loi, Discipline$$,
  '#4682B4',
  ARRAY[21],
  $$La voie de ceux qui imposent la loi et l'ordre. L'opposé de la Voie de l'Empereur Noir, mais du même groupe.$$,
  '[{"level":9,"name":"Arbiter","abilities":[{"name":"Truth Detection","description":"Détecte si une personne ment.","spirituality_cost":3,"cooldown_rounds":0},{"name":"Authority Presence","description":"Aura d''autorité qui inspire le respect.","spirituality_cost":2,"cooldown_rounds":0}],"spirituality_cost":5,"digestion_base":14},{"level":8,"name":"Sheriff","abilities":[{"name":"Law Enforcement","description":"Compétences de maintien de l''ordre.","spirituality_cost":8,"cooldown_rounds":1},{"name":"Tracking","description":"Pistage et traque de fugitifs.","spirituality_cost":10,"cooldown_rounds":2}],"spirituality_cost":10,"digestion_base":30},{"level":7,"name":"Interrogator","abilities":[{"name":"Forced Confession","description":"La cible ne peut s''empêcher de dire la vérité.","spirituality_cost":18,"cooldown_rounds":3},{"name":"Pain Inducement","description":"Inflige la douleur sans laisser de traces.","spirituality_cost":15,"cooldown_rounds":2}],"spirituality_cost":20,"digestion_base":60},{"level":6,"name":"Judge","abilities":[{"name":"Verdict","description":"Prononce un jugement qui inflige des dégâts aux coupables.","spirituality_cost":35,"cooldown_rounds":3},{"name":"Justice Shield","description":"Bouclier proportionnel à l''innocence.","spirituality_cost":30,"cooldown_rounds":5}],"spirituality_cost":40,"digestion_base":120},{"level":5,"name":"Disciplinary Paladin","abilities":[{"name":"Order Aura","description":"Zone où le chaos et le mensonge sont impossibles.","spirituality_cost":60,"cooldown_rounds":10},{"name":"Holy Judgment","description":"Frappe sacrée contre les coupables.","spirituality_cost":70,"cooldown_rounds":3}],"spirituality_cost":80,"digestion_base":240},{"level":4,"name":"Imperative Mage","abilities":[{"name":"Command","description":"Ordre magique irrésistible.","spirituality_cost":120,"cooldown_rounds":8},{"name":"Law Field","description":"Zone où ses lois s''appliquent.","spirituality_cost":100,"cooldown_rounds":5}],"spirituality_cost":150,"digestion_base":500},{"level":3,"name":"Chaos Hunter","abilities":[{"name":"Chaos Purge","description":"Traque et élimine le chaos.","spirituality_cost":250,"cooldown_rounds":10},{"name":"Order Domain","description":"Domaine d''ordre absolu.","spirituality_cost":200,"cooldown_rounds":12}],"spirituality_cost":300,"digestion_base":1000},{"level":2,"name":"Balancer","abilities":[{"name":"Balance Authority","description":"Maintient l''équilibre entre ordre et chaos.","spirituality_cost":450,"cooldown_rounds":0},{"name":"Karmic Judgment","description":"Jugement karmique sur toute créature.","spirituality_cost":400,"cooldown_rounds":0}],"spirituality_cost":500,"digestion_base":1825},{"level":1,"name":"Hand of Order","abilities":[{"name":"Order Sovereignty","description":"Souveraineté sur l''ordre.","spirituality_cost":800,"cooldown_rounds":0},{"name":"Ultimate Justice","description":"Justice ultime et irrévocable.","spirituality_cost":700,"cooldown_rounds":0}],"spirituality_cost":1000,"digestion_base":3650},{"level":0,"name":"Justiciar","abilities":[{"name":"Divinité — Justiciar","description":"Puissance divine sur la justice et l''ordre.","spirituality_cost":2000,"cooldown_rounds":0}],"spirituality_cost":2000,"digestion_base":7300}]'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  god_name = EXCLUDED.god_name,
  domain = EXCLUDED.domain,
  color_hex = EXCLUDED.color_hex,
  adjacent_pathway_ids = EXCLUDED.adjacent_pathway_ids,
  description = EXCLUDED.description,
  sequences = EXCLUDED.sequences;

-- Reset de la séquence d'ID
SELECT setval('pathways_id_seq', (SELECT MAX(id) FROM pathways), true);
