/* Words for the Daily Climb (daily.html). EDIT THESE to change what comes up.
   Five age groups: K1 (Kindergarten and Grade 1), g23, g45, g68 and g910.
   MEANINGS: "word: what it means". The game takes the wrong answers from other words in the same list,
             so keep the meanings clearly different from each other.
   SPELLINGS: "right wrong wrong". The first spelling is the right one (Canadian spelling).
   SOUNDS: questions for the youngest children: "question | right answer | wrong | wrong". */
const CLIMB = {
  MEANINGS: {
    K1: `huge: very, very big
tiny: very small
quick: fast
damp: a little bit wet
chilly: a little bit cold
glad: happy
silent: with no sound at all
nap: a short sleep
sip: a small drink
leap: a big jump
hug: to hold someone in your arms
peel: to take the skin off a fruit
stir: to mix with a spoon
sticky: like glue or honey
crunchy: noisy when you bite it
bright: giving lots of light
empty: with nothing inside
full: with no room left inside
early: before the usual time
late: after the usual time
nest: a home that a bird makes
den: a home for a fox or a bear
sprout: a brand-new plant coming up
flock: a group of birds
herd: a group of cows
author: a person who writes books
baker: a person who makes bread
twin: one of two children born together
corner: where two sides meet
shadow: a dark shape made when you block the light
melt: to turn from ice to water
freeze: to turn from water to ice
float: to stay on top of the water
sink: to go to the bottom of the water
borrow: to use something, then give it back
lost: not able to find the way
brave: doing something even when it's scary
gentle: soft and careful
soggy: very wet and mushy
curious: wanting to find out more`,
    g23: `ancient: from a very long time ago
arrive: to get to a place
blizzard: a big snowstorm with strong wind
boast: to talk too proudly about yourself
calm: peaceful and quiet
cautious: careful to stay away from danger
collect: to gather things and keep them
crooked: bent, not straight
delicious: tasting very good
discover: to find something for the first time
doubt: to not feel sure about something
enemy: someone who wants to hurt you
exhausted: very, very tired
familiar: something you know well
furious: very angry
glance: to take a quick look
harvest: to pick the crops when they're ready
imitate: to copy what someone does
invisible: not able to be seen
journey: a long trip
lonely: sad because you're by yourself
narrow: not wide
nervous: worried about what might happen
odd: strange or unusual
opposite: as different as can be, like up and down
patient: able to wait without getting upset
plead: to ask for something again and again
precious: worth a lot, or loved very much
predict: to say what you think will happen next
protect: to keep safe from harm
repair: to fix something broken
rescue: to save someone from danger
rough: bumpy, not smooth
scatter: to throw things in many directions
shallow: not deep
starving: very, very hungry
stroll: a slow, easy walk
sturdy: strong and hard to break
tidy: neat, with everything in its place
vanish: to be gone all of a sudden`,
    g45: `abandon: to leave something behind for good
absorb: to soak up a liquid
abundant: more than enough
accurate: exactly right
admire: to think very highly of someone
approach: to come closer
assist: to help
barren: with nothing growing on it
brief: lasting only a short time
collapse: to fall down suddenly
compare: to look at how things are alike and different
conceal: to hide something
conclude: to decide something after thinking
courteous: polite and thoughtful
dawn: the time when the sun comes up
defend: to protect from an attack
dusk: the time just after sunset
elegant: graceful and beautiful
encourage: to give someone hope or confidence
expand: to get bigger
expert: someone who knows a lot about one thing
flexible: able to bend without breaking
fragile: easy to break
hazard: something that could cause harm
hesitate: to pause before doing something
identical: exactly the same
jealous: wishing you had what someone else has
migrate: to travel to a new place each season
mischief: small, playful trouble
moist: slightly wet
observe: to watch carefully
opponent: the person you play against
peculiar: strange, in a surprising way
persuade: to talk someone into something
reluctant: not wanting to do something
resident: a person who lives in a place
scarce: hard to find, because there's very little
seldom: not very often
soar: to fly high in the air
transparent: clear enough to see through`,
    g68: `adapt: to change to fit a new situation
adversity: hard times
ambiguous: having more than one possible meaning
anticipate: to expect something and get ready for it
articulate: able to put thoughts into clear words
authentic: real, not a copy
candid: honest, even when it's awkward
coherent: clear and easy to follow
compassion: caring about someone who is suffering
comprehensive: covering everything
condense: to make shorter
consequence: what happens because of an action
controversial: causing a lot of disagreement
convey: to get an idea across
credible: able to be believed
deliberate: done on purpose
detrimental: causing harm
diligent: working hard and carefully
discrepancy: a difference between two things that should match
distort: to twist out of shape or away from the truth
emerge: to come out into view
feasible: possible to do
fluctuate: to keep going up and down
formidable: so strong or difficult that it's a bit scary
frugal: careful not to waste money
futile: with no chance of working
hinder: to slow down or get in the way
indifferent: not caring one way or the other
initiate: to start something
mediocre: only average, not very good
notorious: famous for something bad
novel: new and different
optimistic: expecting good things to happen
perceive: to notice or understand
predecessor: the person who had the job before
prominent: well known, or easy to notice
redundant: repeating what's already there
subtle: so slight that it's hard to notice
tentative: not certain yet
versatile: useful in many different ways`,
    g910: `abate: to become less strong
acrimonious: full of angry, bitter words
alleviate: to make pain or trouble easier to bear
anomaly: something that doesn't fit the usual pattern
apathy: a lack of interest or feeling
arbitrary: based on chance or whim, not reason
austere: plain and strict, with no comforts
bolster: to support or make stronger
capricious: changing moods or plans without warning
circumspect: careful to think of the risks first
complacent: so satisfied that you stop trying
conjecture: a guess made without enough evidence
deference: polite respect for someone's judgment
didactic: meant to teach a lesson
discern: to see or recognize with effort
disparate: so different that they're hard to compare
eccentric: unusual in a harmless or amusing way
enigma: a mystery that's hard to explain
equivocal: deliberately unclear
exemplary: good enough to be copied
fervent: showing very strong feeling
gregarious: fond of being with other people
hackneyed: overused until it has lost its effect
impetuous: acting fast, without thinking
incisive: sharp and going straight to the point
innocuous: harmless
intrinsic: belonging naturally to something
laconic: saying very little
lucid: clear and easy to understand
magnanimous: generous, especially to a rival
nefarious: wicked or criminal
nostalgia: a fond longing for the past
opulent: rich and luxurious
placate: to calm someone who is angry
precedent: an earlier case used as an example
refute: to prove that something is wrong
sardonic: mocking in a bitter way
stoic: showing no pain or complaint
transient: staying only a short while
verbose: using far too many words`
  },
  SPELLINGS: {
    g23: `because becuse becaus
friend freind frend
people poeple peeple
said sed sayd
they thay thier
again agen agian
school shcool skool
night nihgt nigth
write wriet writte
every evry evrey
house howse huose
water watter wotter
little littel litle
pretty pritty prettey
laugh laff laghf
enough enuf enouph
thought thougt thawt
caught cought cauhgt
picture picure pickture
animal aminal animel
morning mourning mornning
sister sistir sisster
winter wintir wintter
colour coulor culour
favourite favrite favourit
Wednesday Wensday Wendesday
February Febuary Feburary
Tuesday Toosday Tusday
eight eigth aight
circle sircle cercle
knife nife knif
climb climbe klimb
island iland islend
bicycle bycicle bicicle
beautiful beautifull beutiful
different diffrent diferent
surprise suprise surprice
question qwestion questian
answer anser answar
ready reddy redy`,
    g45: `believe beleive belive
receive recieve receve
separate seperate separete
necessary neccessary necesary
neighbour nieghbour neighber
weird wierd weerd
calendar calander calandar
library libary liberry
government goverment governmant
environment enviroment environmant
tomorrow tommorow tomorow
beginning begining beggining
disappear dissapear disapear
disappoint dissapoint disapoint
address adress addres
business buisness bussiness
exercise excercise exersise
vegetable vegtable vegatable
temperature temprature temperture
restaurant restaraunt resturant
knowledge knowlege knowladge
stomach stomache stumach
muscle mussle muscel
science sience scienc
scissors sissors scisors
height heigth hieght
weight wieght weigt
minute minite minut
interesting intresting interestting
probably probly probaly
finally finaly finnally
usually usualy ussually
although allthough althow
through thrugh throgh
straight strate straigt
thirsty thirstey thirtsy
centre centrre sentre
theatre theetre theature
favour faver favvour
cheque chekk chequ`,
    g68: `accommodate accomodate acommodate
definitely definately definitly
embarrass embarass embarras
occurred occured ocurred
occasion occassion ocasion
rhythm rythm rhythem
argument arguement argumant
conscience concience consience
conscious concious consious
committee comittee commitee
independent independant independint
existence existance existense
grammar grammer gramar
guarantee garantee guarentee
harass harrass harras
immediately immediatly imediately
maintenance maintainance maintenence
millennium millenium milennium
noticeable noticable noticible
parallel paralell parrallel
persuade pursuade perswade
privilege priviledge privelege
pronunciation pronounciation pronunciacion
recommend recomend reccommend
restaurant restaraunt resturant
schedule schedual shedule
similar similer simalar
sincerely sincerly sincerley
successful succesful successfull
surprise suprise surprice
threshold threshhold thresold
tongue tounge tonge
twelfth twelth twelvth
until untill untell
vacuum vaccum vacume
weird wierd weerd
writing writting writeing
achieve acheive achive
apparent apparant aparent
humorous humourous humerous`,
    g910: `acquaintance aquaintance acquaintence
acquire aquire acquier
amateur amature amatuer
analysis analisis analysys
annihilate anihilate annilate
bureaucracy beaurocracy bureacracy
camouflage camoflage camouflague
catastrophe catastrophy catastrofe
cemetery cemetary cematery
colleague collegue coleague
colonel colonal kernal
connoisseur connoiseur conoisseur
conscientious conscientous consciencious
consensus concensus consencus
correspondence correspondance corespondence
counterfeit counterfiet conterfeit
desperate desparate despirate
dilemma dilemna dilema
entrepreneur entrepeneur entreprenuer
exaggerate exagerate exxagerate
exhilarate exhilerate exilarate
fluorescent florescent flourescent
hierarchy heirarchy hierachy
hygiene hygeine hygene
hypocrisy hypocracy hipocrisy
indispensable indispensible indespensable
inoculate innoculate inocculate
liaison liason liasion
lieutenant leutenant lieutenent
mischievous mischievious mischevous
miscellaneous miscelaneous miscellanious
nauseous nauseus nautious
perseverance perserverance perseverence
pharaoh pharoah pharoh
playwright playwrite playright
questionnaire questionaire questionnair
sacrilegious sacreligious sacriligious
silhouette silouette silhoutte
sergeant sargeant sergent
surveillance surveilance survaillance`
  },
  SOUNDS: `Which word rhymes with "cat"? | hat | cup | dog
Which word rhymes with "pig"? | wig | pan | leg
Which word rhymes with "sun"? | run | sit | map
Which word rhymes with "bed"? | red | bad | box
Which word rhymes with "hop"? | mop | hat | hug
Which word rhymes with "bee"? | tree | bus | bat
Which word rhymes with "star"? | car | sit | stop
Which word rhymes with "moon"? | spoon | man | milk
Which word rhymes with "night"? | light | nest | net
Which word rhymes with "goat"? | boat | game | get
Which word starts like "ball"? | bus | dog | sun
Which word starts like "sock"? | sand | milk | cat
Which word starts like "fish"? | fan | van | pig
Which word starts like "duck"? | door | bed | goat
Which word starts like "moon"? | mouse | nose | zoo
Which word starts like "leaf"? | lamp | rain | tent
Which word starts like "rain"? | rock | wing | jam
Which word starts like "ship"? | shoe | sock | chin
Which word starts like "chair"? | cheese | ship | cat
Which word starts like "tree"? | train | cup | sheep
Which word ends like "dog"? | bug | top | hat
Which word ends like "bus"? | gas | bun | cup
Which word ends like "ten"? | fan | leg | tub
Which word ends like "fish"? | brush | fist | duck
What letter does "zebra" start with? | z | s | x
What letter does "kite" start with? | k | t | g
What letter does "yellow" start with? | y | w | j
What letter does "queen" start with? | q | k | p
Which word is spelled right? | the | teh | hte
Which word is spelled right? | was | wuz | waz
Which word is spelled right? | you | yoo | yuo
Which word is spelled right? | like | liek | lik
Which word is spelled right? | jump | jumpe | jupm
Which word is spelled right? | play | plai | paly
Which word is spelled right? | good | gud | goood
Which word means more than one? | cats | cat | cat's
Which word means more than one? | feet | foot | foots
Which one is a sentence? | The cat ran. | the cat | ran cat the
What goes at the end of a question? | ? | . | !
Which word is a colour? | green | grass | great`
};
