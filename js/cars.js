// One entry per gear. lamps = headlight positions on the cut-out (0..1). room = place in the showroom picture.
window.CARS = [
  { id:'c1', close:'p1', gear:'1', big:'LC 300', name:'Toyota Land Cruiser 300', brand:'TOYOTA', line:'One V6, two turbos.', look:'dark', wall:'slats', tone:'#17191b', floor:'#0d0f11', c:'#ffbd72', letters:['#fff','#b9bec4'],
    stats:[['306','hp','Power'],['8.1','s','0-100 km/h'],['210','km/h','Top speed'],['700','Nm','Torque']], lamps:[[.59,.39],[.905,.37]],
    facts:[['Engine','3.3 V6 twin-turbo diesel'],['Power','306 hp'],['Torque','700 Nm'],['0-100 km/h','8.1 s, tested'],['Top speed','210 km/h'],['Gearbox','Automatic, 10-speed'],['Drive','4x4, all the time'],['Colour','Pearl white']],
    src:['Toyota Rwanda','https://toyotarwanda.com/en/range/toyota-rwanda/land-cruiser-300','The Citizen road test','https://www.citizen.co.za/motoring/toyota-land-cruiser-300-petrol-vs-diesel-comparison-review'], room:[.5,.742,.25,0] },
  { id:'c2', close:'p2', gear:'2', big:'SORENTO', name:'Kia Sorento', brand:'KIA', line:'Room for seven, diesel for far.', look:'light', wall:'plaster', tone:'#d9b48a', floor:'#c79f75', c:'#8a4b22', letters:['#4c4f56','#1d1e22'],
    stats:[['193','hp','Power'],['9.2','s','0-100 km/h'],['205','km/h','Top speed'],['440','Nm','Torque']], lamps:[[.555,.40],[.895,.36]],
    facts:[['Engine','2.2 four-cylinder diesel'],['Power','193 hp'],['Torque','440 Nm'],['0-100 km/h','9.2 s'],['Top speed','205 km/h'],['Gearbox','Dual-clutch, 8-speed'],['Drive','All-wheel drive'],['Colour','Graphite grey']],
    src:['Autotijd','https://autotijd.be/en/specs/kia/sorento/22-crdi-193-awd-4282'], room:[.235,.735,.225,0] },
  { id:'c3', close:'p3', gear:'3', big:'RANGE', name:'Range Rover', brand:'LAND ROVER', line:'Straight six, hardly a sound.', look:'dark', wall:'plaster', tone:'#2f5645', floor:'#1f3b30', c:'#a9d3b8', letters:['#e9efe9','#86a394'],
    stats:[['350','hp','Power'],['6.0','s','0-100 km/h'],['234','km/h','Top speed'],['700','Nm','Torque']], lamps:[[.585,.38],[.888,.365]],
    facts:[['Engine','3.0 straight-six diesel'],['Power','350 hp'],['Torque','700 Nm'],['0-100 km/h','6.0 s'],['Top speed','234 km/h'],['Gearbox','Automatic, 8-speed'],['Drive','All-wheel drive'],['Colour','Black']],
    src:['Ultimate Specs','https://www.ultimatespecs.com/car-specs/Land-Rover/149445/Land-Rover-Range-Rover-(L460)-D350-Auto.html'], room:[.115,.905,.37,0] },
  { id:'c4', close:'p4', gear:'4', big:'RAV4', name:'Toyota RAV4 Hybrid', brand:'TOYOTA', line:'Petrol and electric, sharing the work.', look:'light', wall:'plaster', tone:'#cf7550', floor:'#b9603d', c:'#5a1f0c', letters:['#fdf3ec','#e6c3b0'],
    stats:[['222','hp','Power'],['8.1','s','0-100 km/h'],['180','km/h','Top speed'],['2.5','L','Engine']], lamps:[[.59,.36],[.885,.355]],
    facts:[['Engine','2.5 petrol with electric motors'],['Power','222 hp together'],['Torque','221 Nm, petrol engine only'],['0-100 km/h','8.1 s'],['Top speed','180 km/h'],['Gearbox','e-CVT'],['Drive','All-wheel drive'],['Colour','Silver']],
    src:['Auto-Data','https://www.auto-data.net/en/toyota-rav4-v-2.5-222hp-hybrid-awd-cvt-34623'], room:[.765,.735,.225,1] },
  { id:'c5', close:'p5', gear:'5', big:'G-CLASS', name:'Mercedes-Benz G-Class', brand:'MERCEDES-BENZ', line:'Square since 1979.', look:'light', wall:'plaster', tone:'#dcd8cd', floor:'#c5c0b3', c:'#1f5a41', letters:['#2b6a4f','#0d2f22'],
    stats:[['367','hp','Power'],['5.8','s','0-100 km/h'],['210','km/h','Top speed'],['750','Nm','Torque']], lamps:[[.608,.44],[.884,.43]],
    facts:[['Engine','G 450 d, straight-six diesel'],['Power','367 hp'],['Torque','750 Nm'],['0-100 km/h','5.8 s'],['Top speed','210 km/h'],['Gearbox','Automatic, 9-speed'],['Drive','4MATIC all-wheel drive'],['Colour','Dark green']],
    src:['Auto-Data','https://auto-data.net/en/mercedes-benz-g-class-long-w465-g-450d-367hp-mild-hybrid-4matic-9g-tronic-51424'], room:[.885,.905,.36,1] },
  { id:'c6', close:'p6', gear:'6', big:'X5', name:'BMW X5', brand:'BMW', line:'Six cylinders and a small electric push.', look:'light', wall:'plaster', tone:'#bcc8d6', floor:'#a3b1c2', c:'#1d3f86', letters:['#2b58b4','#0f2352'],
    stats:[['298','hp','Power'],['6.1','s','0-100 km/h'],['233','km/h','Top speed'],['670','Nm','Torque']], lamps:[[.587,.40],[.885,.39]],
    facts:[['Engine','xDrive30d, six-cylinder diesel'],['Power','298 hp together'],['Torque','670 Nm together'],['0-100 km/h','6.1 s'],['Top speed','233 km/h'],['Gearbox','Automatic, 8-speed'],['Drive','xDrive all-wheel drive'],['Colour','Dark blue']],
    src:['Auto-Data','https://www.auto-data.net/en/bmw-x5-g05-lci-facelift-2023-30d-298hp-mild-hybrid-xdrive-steptronic-47476'], room:[.365,.668,.155,0] },
  { id:'c7', close:'p7', gear:'R', big:'HILUX', name:'Toyota Hilux', brand:'TOYOTA', line:'Four doors, one very useful back.', look:'dark', wall:'plaster', tone:'#8a3a22', floor:'#642614', c:'#ffb394', letters:['#ffe9df','#e29a80'],
    stats:[['204','hp','Power'],['10.7','s','0-100 km/h'],['175','km/h','Top speed'],['500','Nm','Torque']], lamps:[[.605,.38],[.90,.36]],
    facts:[['Engine','2.8 four-cylinder diesel'],['Power','204 hp'],['Torque','500 Nm'],['0-100 km/h','10.7 s'],['Top speed','175 km/h'],['Gearbox','Automatic, 6-speed'],['Drive','4x4'],['Colour','Deep red']],
    src:['Auto-Data','https://www.auto-data.net/en/toyota-hilux-double-cab-viii-facelift-2020-2.8-d-4d-204hp-4x4-automatic-41947'], room:[.635,.668,.155,1] }
];
// Tour captions: film frames in and out (24 frames = 1 second of film)
window.CAPS = [
  { a:26,  b:128, h:'Built for hills.', p:'Rwanda has about a thousand of them. This one asks for more.', n:[['306 hp','diesel V6'],['700 Nm','of pull'],['10','gears']] },
  { a:168, b:262, h:'No small hello.', p:'A flat nose, a wide grille, and not one shy line.' },
  { a:330, b:432, h:'It saw you first.', p:'One bright line under a row of lenses, for the road after dark.' },
  { a:506, b:604, h:'Big shoes.', p:'Tall tyres and plenty of air under the doors, for when the tarmac ends.' },
  { a:700, b:800, h:'Six cylinders. Two turbos.', p:'All 700 Nm arrive at just 1,600 rpm.' },
  { a:848, b:912, h:'The view you get.', p:'0 to 100 km/h in about eight seconds. Then only the lights.' },
  { a:942, b:976, h:'It breathes here.', p:'Go on. Press the pedal.', rev:1 },
  { a:1024,b:1120,h:'It owns the climb.', p:'The way out is just ahead.' },
  { a:1318,b:1372,h:'Home.', p:'Seven spaces at the door, one round stage inside, and all of Kigali below.' }
];
// Film frame 0: centre x, centre y and width of the deck cut-out so the car stays put as the light passes over it.
window.MATCH = [.6075, .606, .572];
// Tall phones show part of the wide picture: [film frame, centre of interest 0..1]
window.FOCUS = [[0,.61],[48,.6],[96,.56],[150,.5],[270,.5],[320,.66],[380,.55],[440,.52],[500,.64],[560,.62],[600,.62],[650,.6],[720,.6],[830,.55],[860,.5],[905,.5],[940,.74],[968,.76],[1000,.52],[1060,.5],[1220,.5],[1280,.645],[1350,.615],[1385,.5]];
