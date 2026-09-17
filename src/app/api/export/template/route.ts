import { NextResponse } from 'next/server';

export async function GET() {
  const csvContent = `Nom,Prenom,NomJeuneFille,Sexe,DateNaissance,Telephone,Email,Adresse,Quartier,StatutMatrimonial,DateMariage,DateConversion,DateBapteme,Statut,FamilleNom,FamilleRole,Ministeres,Notes
Jean-Baptiste,Emmanuel,,M,1972-04-14,+509 3700-1111,pasteur@ebjpignon.org,Rue Principale,Centre-ville,MARIE,1998-07-18,1988-03-20,1988-12-25,ACTIF,Famille Jean-Baptiste,CHEF,Diaconat,Pasteur titulaire
Augustin,Marie Rose,,F,1976-09-17,+509 3700-1112,marierose@ebjpignon.org,Rue Principale,Centre-ville,MARIE,1998-07-18,1990-05-12,1990-11-04,ACTIF,Famille Jean-Baptiste,CONJOINT,Chorale,Épouse du pasteur
Saint-Fleur,Kensley,,M,1995-07-03,+509 3700-3333,jeunesse@ebjpignon.org,Zone Guichard,Guichard,CELIBATAIRE,,,2010-09-12,2011-03-27,ACTIF,Famille Saint-Fleur,CHEF,Jeunesse,Président de la jeunesse
Célestin,Frantz,,M,1998-03-14,+509 3700-6007,,Guichard,Guichard,CELIBATAIRE,,,2012-05-10,2013-02-14,ETUDES_TRAVAIL_AILLEURS,,AUTRE,Jeunesse,Étudiant en agronomie aux Cayes
`;

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="modele_import_membres_ebjp.csv"',
    },
  });
}
