function ideas(words,random,initial='all'){
  const groups=Object.keys(words);
  const items=groups.flatMap(group=>words[group].flatMap((line,i)=>
    line.split('|').map(word=>({word,group,level:i+1}))));
  const known=new Set(items.map(item=>item.word));
  const matches=(s,item)=>(s.group==='all'||item.group===s.group)&&(!s.level||item.level===s.level);
  const modes=['ask','act','tell','draw'];
  function draw(s){
    const pool=items.filter(item=>matches(s,item));
    const used=new Set(s.history);
    let left=pool.filter(item=>!used.has(item.word));
    if(!left.length){
       
      for(const item of pool)used.delete(item.word);
      left=pool.filter(item=>item.word!==s.history.at(-1));
    }
    s.word=left[random(left.length)].word;
    s.history=[...used,s.word];
  }
  function fresh(){
    const s={phase:'pick',group:initial,level:0,history:[],mode:'',turn:0,points:[0,0],questions:0,until:0};
    draw(s);
    return s;
  }
  function valid(s){
    const range=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
    return !!s && (s.group==='all'&&initial==='all'||groups.includes(s.group)) && range(s.level,3) &&
      Array.isArray(s.history) && s.history.length<=items.length && s.history.every(w=>known.has(w)) &&
      new Set(s.history).size===s.history.length &&
      (s.phase==='pass'?s.word==='':s.word===s.history.at(-1)&&items.some(item=>item.word===s.word&&matches(s,item))) &&
      Array.isArray(s.points)&&s.points.length===2&&s.points.every(n=>range(n,3)) &&
      range(s.turn,5)&&range(s.questions,20)&&(!['end','result'].includes(s.phase)||typeof s.got==='boolean')&&Number.isSafeInteger(s.until)&&s.until>=0 &&
      (s.phase==='pick'||s.phase==='sketch'?s.mode==='' : modes.includes(s.mode)&&
        ['pass','clue','pad','judge','result','end'].includes(s.phase));
  }
  function pass(s){
    Object.assign(s,{phase:'pass',word:'',questions:0,until:0});
  }
  function start(s,mode){
    Object.assign(s,{mode,turn:0,points:[0,0]});
    pass(s);
  }
  function reveal(s,now){
    draw(s);
    s.phase='clue';
    s.until=now+(s.mode==='ask'?180000:60000);
  }
  function count(s){
    if(s.phase==='clue' && ++s.questions===20)s.phase='judge';
  }
  function score(s,got){
    s.points[s.turn%2]+=Number(got);
    s.got=got;
    s.phase=s.turn===5?'end':'result';
  }
  function advance(s){
    s.turn++;
    pass(s);
  }
  function link(s){
    if(s.phase!=='pick'&&s.phase!=='sketch')return null;
    return {...s,history:[s.word],phase:'pick',points:[0,0],turn:0,questions:0,until:0};
  }
  function restore(shared,local){
    if(shared.phase!=='pick')return local;
    const history=local.history.filter(word=>word!==shared.word);
    return {...shared,history:[...history,shared.word]};
  }
  return {fresh,draw,valid,start,reveal,count,score,advance,link,restore};
}
if(typeof module!=='undefined')module.exports={ideas};

const ideaWords={"animals":["Cat|Dog|Kitten|Puppy|Rabbit|Hamster|Guinea pig|Mouse|Goldfish|Parrot|Turtle|Frog|Butterfly|Bee|Ladybug|Ant|Snail|Caterpillar|Fish|Starfish|Crab|Whale|Dolphin|Octopus|Seal|Penguin|Duck|Duckling|Chicken|Chick|Rooster|Goose|Turkey|Sheep|Lamb|Pig|Piglet|Cow|Calf|Horse|Pony|Donkey|Goat|Owl|Swan|Robin|Woodpecker|Peacock|Flamingo|Toucan|Eagle|Crow|White dove|Pigeon|Bear|Polar bear|Panda|Koala|Monkey|Gorilla|Elephant|Lion|Tiger|Leopard|Giraffe|Zebra|Kangaroo|Camel|Hippopotamus|Rhino|Crocodile|Lizard|Squirrel|Deer|Fox|Hedgehog|Raccoon|Skunk|Wolf|Otter pup|Otter|Moose|Walrus|Seahorse|Jellyfish|Clownfish|Shark|Sea turtle|Squid|Dinosaur|Dragonfly|Grasshopper|Earthworm|Tadpole","Brown bear|Black bear|Grizzly bear|Red panda|Cheetah|Snow leopard|Lion cub|Tiger cub|Lynx|Wildcat|Jaguar|Mountain lion|Bobcat|Coyote|Arctic fox|Chihuahua|Bulldog|Poodle|Beagle|Dalmatian|Husky|Golden retriever|Sheepdog|Dachshund|Pug|Corgi|Greyhound|Tabby cat|Siamese cat|Persian cat|Lop-eared rabbit|Hare|Chipmunk|Groundhog|Prairie dog|Flying squirrel|Gerbil|Ferret|Field mouse|Garden mole|Badger|Porcupine|Opossum|Armadillo|Anteater|Sloth|Meerkat|Lemur|Chimpanzee|Orangutan|Baboon|Howler monkey|Spider monkey|Gibbon|Wombat|Wallaby|Platypus|Llama|Alpaca|Bison|Yak|Buffalo|Ox|Mule|Foal|Zebra foal|Fawn|Reindeer|Elk|Gazelle|Antelope|Mountain goat|Wild boar|Warthog|Bighorn ram|Hen|Mallard|Gosling|Penguin chick|Emperor penguin|Puffin|Pelican|Seagull|Heron|Stork|Crane|Ostrich|Emu|Kiwi bird|Cockatoo|Parakeet|Canary|Hummingbird|Kingfisher|Blue jay|Cardinal|Sparrow|Magpie|Raven|Falcon|Hawk|Bald eagle|Snowy owl|Barn owl|Blackbird|Cuckoo|Swallow|Roadrunner|Quail|Vulture|Alligator|Tortoise|Chameleon|Iguana|Gecko|Salamander|Tree frog|Bullfrog|Toad|Newt|Sea lion|Sea otter|Blue whale|Humpback whale|Orca|Narwhal|Beluga whale|Manatee|Manta ray|Hammerhead shark|Whale shark|Swordfish|Pufferfish|Angelfish|Flying fish|Catfish|Salmon|Tuna|Eel|Lobster|Hermit crab|Shrimp|Sea snail|Oyster|Clam|Sea urchin|Beetle|Bumblebee|Firefly|Moth|Cricket|Praying mantis|Centipede|Inchworm|Monarch butterfly|Honeybee|Triceratops|Stegosaurus|Tyrannosaurus|Woolly mammoth|Guinea fowl|Great Dane|Chinchilla|Macaw","Red squirrel|Arctic hare|Snowshoe hare|Cottontail rabbit|Kangaroo rat|Capybara|River otter|Weasel|Fennec fox|Dingo|African wild dog|Border collie|German shepherd|Labrador retriever|Cocker spaniel|Pomeranian|Terrier|Guide dog|Sled dog|Calico cat|Hairless cat|Black panther|Clouded leopard|Spectacled bear|Panda cub|Koala joey|Baby kangaroo|Fruit bat|Red kangaroo|Ring-tailed lemur|Squirrel monkey|Capuchin monkey|Mountain gorilla|African elephant|Asian elephant|Baby elephant|One-humped camel|Cattle dog|Highland cow|Longhorn cow|Dairy cow|Musk ox|Wildebeest|White-tailed deer|Miniature horse|Shetland pony|Racehorse|Aardvark|Quokka|Sugar glider|Three-toed sloth|King penguin|Rockhopper penguin|Albatross|Egret|Spoonbill|White stork|Blue heron|Black swan|Mandarin duck|Canada goose|Wood duck|Wild turkey|Pheasant|Kookaburra|Bird of paradise|Cockatiel|Scarlet macaw|African gray parrot|Lovebird|Goldfinch|Wren|Bluebird|Mockingbird|Nightingale|Wood pigeon|Barn swallow|Red-tailed hawk|Peregrine falcon|Golden eagle|Great horned owl|Burrowing owl|Osprey|Giant tortoise|Box turtle|Leatherback turtle|Green sea turtle|Marine iguana|Bearded dragon|Komodo dragon|Frilled lizard|Leopard gecko|Red-eyed tree frog|Glass frog|Axolotl|Tiger salamander|Bottlenose dolphin|Pink river dolphin|Porpoise|Gray whale|Elephant seal|Harp seal|Leopard seal|Great white shark|Tiger shark|Zebra shark|Sawfish|Stingray|Electric eel|Moray eel|Lionfish|Parrotfish|Rainbow trout|Koi|Sardine|Halibut|Flounder|Giant squid|Cuttlefish|Horseshoe crab|Fiddler crab|Blue crab|Spider crab|Crayfish|Scallop|Mussel|Sea anemone|Coral|Sand dollar|Sea sponge|Stag beetle|Rhinoceros beetle|Leaf insect|Leaf-cutter ant|Queen bee|Silkworm|Luna moth|Swallowtail butterfly|Millipede|Brontosaurus|Brachiosaurus|Ankylosaurus|Velociraptor|Pterodactyl|Arctic wolf|Spotted seal|Hummingbird moth|Baby rhino"],"things":["Balloon|Kite|Teddy bear|Doll|Rocking horse|Building block|Pinwheel|Jigsaw puzzle|Snow globe|Puppet|Rubber duck|Dollhouse|Spinning top|Crayon|Pencil|Paintbrush|Paint pot|Pen|Marker|Ruler|Eraser|Book|Notebook|Envelope|Stamp|Paper airplane|Picture frame|Map|Globe|Chalkboard|Chalk|Scissors|Pencil case|Bookmark|Flag|Umbrella|Sun hat|Crown|Baseball cap|Scarf|Mitten|Sock|Boot|Slipper|Sneaker|T-shirt|Dress|Skirt|Sweater|Coat|Pajamas|Bow tie|Belt|Sunglasses|Watch|Bracelet|Necklace|Handbag|Suitcase|Wallet|Comb|Hairbrush|Toothbrush|Soap|Towel|Mirror|Bathtub|Bucket|Broom|Sponge|Cup|Plate|Spoon|Fork|Teapot|Mug|Bottle|Straw|Lunch box|Water bottle|Frying pan|Rolling pin|Salt shaker|Kettle|Table|Chair|Pillow|Blanket|Sofa|Lamp|Window|Door|Key|Lock|House|Roof|Chimney|Fence|Mailbox|Gate|Tent|Ladder|Clock|Alarm clock|Candle|Gift box|Basket|Heart|Star|Sun|Moon|Cloud|Rainbow|Snowman|Snowflake|Raindrop|Icicle|Mountain|Volcano|Rock|Leaf|Tree|Flower|Rose|Tulip|Sunflower|Daisy|Cactus|Mushroom|Pine tree|Palm tree|Acorn|Nest|Feather|Log|Flowerpot|Watering can|Shovel|Beach ball|Sandcastle|American football|Soccer ball|Basketball|Baseball|Tennis ball|Bicycle|Car|Truck|Bus|School bus|Train|Boat|Sailboat|Airplane|Rocket|Parachute|Traffic light|Wheel|Lighthouse|Drum|Guitar|Piano|Flute|Microphone|Music note|Camera|Television|Laptop|Flashlight|Light bulb|Headphones|Glasses|Bowl|Bed|Box|Hat|Button|Shoe|Bell|Toy train","Toy robot|Train set|Sock puppet|Doll stroller|Wind-up toy|Puzzle piece|Checker piece|Chessboard|Chess knight|Chess rook|Board game|Cardboard box|Treasure chest|Piggy bank|Medal|Trophy|Rosette|Party hat|Birthday candle|Greeting card|Ribbon|Confetti|Streamer|Paper fan|Paper boat|Paper crown|Paper lantern|Paper cup|Tape dispenser|Stapler|Hole punch|Colored pencil|Fountain pen|Clipboard|Folder|Binder|Sketchbook|Paint palette|Easel|Canvas|Chalk eraser|School desk|Bookshelf|Comic book|Newspaper|Magazine|Postcard|Letter|Scroll|Magnifying glass|Pocket compass|Binoculars|Telescope|Microscope|Magnet|Calculator|Hourglass|Stopwatch|Thermometer|Measuring tape|Yardstick|Bell tower|Watchtower|Windmill|Water tower|Bridge|Castle|Tower|Igloo|Barn|Doghouse|Birdhouse|Tree house|Garden shed|Greenhouse|Brick wall|Stone wall|Garden path|Bench|Park fountain|Playground slide|Seesaw|Picnic table|Hammock|Beach umbrella|Beach chair|Picnic basket|Sand pail|Sand shovel|Surfboard|Swim ring|Swimming goggles|Flip-flops|Raincoat|Rain boot|Winter hat|Ear warmers|Glove|Jacket|Hoodie|Overalls|Jeans|Shorts|Dress shirt|Vest|Necktie|Apron|Chef hat|Cowboy hat|Top hat|Straw hat|Beret|Helmet|Ballet shoe|Ice skate|Roller skate|Backpack|Tote bag|Shopping bag|Hair ribbon|Headband|Hair clip|Diamond ring|Earring|Badge|Hanger|Thread spool|Ball of yarn|Patch|Quilt|Cushion|Rug|Curtain|Rocking chair|Armchair|Desk|Desk lamp|Floor lamp|Dresser|Bunk bed|Crib|Nightstand|Drawer|Cupboard|Doorbell|Doorknob|Doormat|Coat rack|Wastebasket|Laundry basket|Clothesline|Iron|Ironing board|Mop|Dustpan|Vacuum cleaner|Washing machine|Sink|Faucet|Hair dryer|Alarm bell|Oven|Stove|Refrigerator|Toaster|Blender|Microwave|Kitchen scale|Cutting board|Wooden spoon|Ladle|Whisk|Spatula|Oven mitt|Cookie cutter|Muffin tin|Baking tray|Cookie jar|Sugar bowl|Saucer|Teacup|Milk jug|Juice carton|Jam jar|Napkin|Tablecloth|Tray|Chopsticks|Egg carton|Lunch tray|Coffee pot|Scooter|Skateboard|Snowboard|Tricycle|Unicycle|Motorcycle|Taxi|Race car|Police car|Fire engine|Ambulance|Dump truck|Pickup truck|Ice cream truck|Mail truck|Tractor|Bulldozer|Steamroller|Forklift|Train engine|Train track|Train car|Subway train|Cable car|Van|Camper|Helicopter|Glider|Jet|Spaceship|Satellite|Flying saucer|Submarine|Ferry|Rowboat|Canoe|Kayak|Raft|Cruise ship|Tugboat|Anchor|Oar|Sail|Lifebuoy|Suitcase tag|Steering wheel|Tire|Windshield|Traffic cone|Road sign|Parking meter|Crosswalk|Fire hydrant|Train ticket|Ferris wheel|Carousel|Garden hose|Rake|Wheelbarrow|Hammer|Toolbox|Wrench|Paint roller|Paint can|Padlock|Chain|Basketball hoop|Bowling pin|Bowling ball|Golf club|Golf ball|Volleyball|Soccer goal|Scoreboard|Finish line|Tambourine|Trumpet|Violin|Harp|Electric guitar|Keyboard|Radio|Remote control|Computer mouse|Computer screen|Smartphone|Tablet|Video camera|Speaker|Extension cord|Light switch|Wind chime|Snowball|Snow fort|Iceberg|Waterfall|Wave|Puddle|Pebble|Boulder|Pine cone|Tree stump|Oak tree|Maple leaf|Branch|Bush|Fern|Dandelion|Clover|Lily pad|Water lily|Poppy flower|Daffodil|Spiderweb|Honeycomb|Seashell|Pearl|Comet|Shooting star|Planet|Crescent moon|Hot air balloon|Toy truck|Vase|Sled|Tennis racket|Baseball glove","Kaleidoscope|Music box|Stuffed penguin|Pinball machine|Arcade cabinet|Juggling ball|Paper crane|Cardboard tube|Spiral notebook|Graph paper|Protractor|Drawing compass|Paint tube|Watercolor set|Printing press|Typewriter|Desk organizer|Bookend|Chalk box|Weather vane|Weather balloon|Wind sock|Rain gauge|Star chart|Tripod|Photo album|Photo booth|Movie projector|Cinema ticket|Concert ticket|Maracas|Bongo drums|Snare drum|Drum kit|Grand piano|Accordion|Harmonica|Saxophone|Clarinet|Trombone|Tuba|Banjo|Ukulele|Cello|Xylophone|Music stand|Record player|Vinyl record|Earbuds|Charging cable|Computer printer|Game controller|Desk fan|Ceiling fan|Air conditioner|Solar panel|Wind turbine|Robot vacuum|Sewing machine|Knitting basket|Thimble|Mannequin|Measuring cup|Measuring spoons|Kitchen timer|Colander|Potato masher|Juicer|Ice cube tray|Cake stand|Mixing bowl|Waffle iron|Electric mixer|Dish rack|Dishwasher|Bread box|Lunch cooler|Bird feeder|Birdbath|Aquarium|Fishbowl|Beehive|Ant farm|Hamster wheel|Pet carrier|Dog collar|Cat bed|Scratching post|Dog bowl|Feather duster|Towel rack|Bath mat|Showerhead|Bathroom scale|First aid kit|Bandage|Stethoscope|Baby stroller|Folding chair|Folding screen|Writing desk|Cuckoo clock|Grandfather clock|Chandelier|Lampshade|Lantern|Fireplace|Mantelpiece|Window box|Balcony|Staircase|Spiral staircase|Escalator|Elevator|Revolving door|Sliding door|Garage door|Door knocker|Bowler hat|Graduation cap|Sun visor|Denim jacket|Baseball uniform|Bicycle helmet|Hockey puck|Badminton racket|Badminton net|Pool table|Tennis net|Running shoe|Snowshoe|Ski lift|Snowplow|Snowmobile|Double-decker bus|Delivery van|Tow truck|Moving truck|Car trailer|Excavator|Crane truck|Combine harvester|Hay wagon|Horse carriage|Train tunnel|Steam train|Freight train|Railroad crossing|Train whistle|Train signal|Monorail|Streetcar|Bicycle bell|Bicycle basket|Motor scooter|Windshield wiper|Gas pump|Suspension bridge|Drawbridge|Park gate|Traffic circle|Billboard|Pedestrian light|Lawn mower|Sprinkler|Workbench|Tool belt|Sandpaper|Pliers|Bolt|Space station|Space helmet|Moon buggy|Mars rover|Seaplane|Biplane|Speedboat|Fishing boat|Houseboat|Container ship|Ocean liner|Sailboat mast|Ship’s wheel|Treasure map|Message in a bottle|Driftwood|Fossil|Dinosaur egg|Weeping willow|Bonsai tree|Coconut palm|Tree roots|Hollow log|Bouquet|Flower crown|Buttercup|Dandelion seed|Rain cloud|Hailstone|Moon crater|Planet with rings|Constellation"],"jobs":["Baker|Farmer|Teacher|Painter|Cook|Pilot|Doctor|Vet|Singer|Artist|Bus driver|Gardener|Dentist|Barber|Astronaut|Photographer","Librarian|Zookeeper|Mechanic|Carpenter|Plumber|Mail carrier|Train conductor|Taxi driver|Hairdresser|Florist|Piano teacher|Drummer|Beekeeper|Tailor|Guitarist|Sailor|Builder","Architect|Weather reporter|Orchestra conductor|Pet groomer|Potter|Park ranger|Shopkeeper|Cartoonist|Jeweler|Violinist|Clockmaker|Tour guide|Camera operator|Dog trainer|Museum guide|Piano tuner"],"places":["Beach|Park|School|Zoo|Farm|Playground|Bakery|Library|Island|Forest|Desert|Garden|Bedroom|Kitchen|Classroom|Lake|River|City|Jungle|Campsite","Airport|Train station|Movie theater|Grocery store|Pet shop|Flower shop|Ice cream shop|Toy store|Restaurant|Post office|Museum|Art gallery|City park|Circus|Concert hall|Orchard|Rainforest|Pond|Valley|Cave","Aquarium tunnel|Observatory|Recording studio|Bookstore|Skating rink|Harbor|Sports stadium|Subway station|Planetarium|School cafeteria|Lemonade stand|Butterfly garden|Mountain village|Island airport"],"food":["Apple|Pear|Banana|Cherry|Peach|Orange slice|Lemon|Grapes|Watermelon|Carrot|Tomato|Pumpkin|Strawberry|Pineapple|Corn|Egg|Cheese|Bread|Pizza|Ice cream|Cookie|Cupcake|Cake|Donut|Sandwich|Pancake|Popcorn|Toast","Blueberry|Raspberry|Blackberry|Coconut|Kiwi fruit|Mango|Avocado|Broccoli|Peas|Radish|Onion|Cabbage|Cucumber|Bell pepper|Potato|Lettuce|Garlic|Pretzel|Croissant|Bagel|Muffin|Waffle|Spaghetti|Soup|Taco|Pie|Pudding|Yogurt","Fruit salad|Blueberry pie|Grilled cheese sandwich|Chocolate chip cookie|Cinnamon roll|Birthday cake|Banana split|Baked potato|Cauliflower|Asparagus|Artichoke|Pomegranate|Pistachio|Walnut|Grapefruit|Oatmeal|Ravioli|Dumpling|Noodles|Vegetable soup|Cheesecake|Caramel apple|Peanut butter"],"actions":["Smiling|Waving|Yawning|Sleeping|Reading|Drawing|Writing|Painting|Listening|Thinking|Laughing|Blinking|Singing|Pointing|Counting|Looking up","Taking a photo|Knitting|Brushing hair|Playing the piano|Playing the flute|Playing the guitar|Reading a map|Watching a movie|Opening a present|Folding a letter|Looking through binoculars|Checking the time|Petting a cat|Stirring soup|Typing|Smelling a flower","Conducting an orchestra|Tuning a violin|Sketching a portrait|Decorating a cake|Looking for lost glasses|Reading tiny print|Watching a tennis match|Making a wish|Choosing a hat|Drawing a circle|Spotting a shooting star|Telling a secret|Painting a sunset|Watching a butterfly|Writing a song"],"pairs":["A camel in a bathtub|A cat in a sock|A bear on a sofa|A mouse in a mug|A frog on a leaf|A dog in boots|A sheep on a cloud|A fish with glasses|A snail on a book|A star on a kite|A duck in a cup|A pig in pajamas|A penguin with a bow tie|A bird in a mitten|A puppy in a basket|A bee with a crown|A bunny in a backpack|A snowman in sunglasses|A crab in a shoe|A turtle in a tent","A zebra at the beach|A giraffe in a scarf|An owl with a newspaper|A whale in a teapot|A monkey with a camera|A panda in a hammock|A dolphin on the moon|A hamster in a taxi|A koala in a tree house|A horse with a backpack|A flamingo in slippers|A seal with an umbrella|A fox at a piano|A parrot on a skateboard|A squirrel in a mailbox|A moose in a sweater|A lion in a sun hat|A hedgehog with a balloon|A rabbit on a sailboat|A cupcake with wings","An elephant in a photo booth|A penguin at a typewriter|A walrus in a rocking chair|A hippo at a sewing machine|A peacock on a carousel|A sloth with a stopwatch|A frog in a hot air balloon|An octopus with a drum kit|A tortoise in a race car|A kangaroo with an accordion|A squirrel in a spacesuit|A chameleon on a rainbow|A raccoon with a telescope|A polar bear in a greenhouse|A snail in a sports stadium|A pelican with a suitcase|A giraffe in a convertible|A duck in a submarine|A llama in a library|A bat with a nightlight"]};(function shared(random, game) {
  const $=id=>document.getElementById(id), t=JSON.parse($('cfg').textContent);
  const root=document.querySelector('.chance'), store=Soli.store, key='solicards-'+t.id+(t.id==='letterpick'||t.perEdition?'-'+Soli.edition:'');
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const read=k=>{try {return JSON.parse(store.getItem(k));} catch {}};
  const write=(k,v)=>{try {store.setItem(k,JSON.stringify(v));} catch {}};
  const look=()=>{const v=read('solicards-look');return v && typeof v==='object' && !Array.isArray(v)?v:{};};
  const sound=$('ch-sound'), full=$('ch-full'), share=$('ch-share'), go=$('go');
  sound.ariaPressed=String(look().sound===true);
  let audio,busy=false;
  function prepareSound(){
    if(sound.ariaPressed==='true') try {audio || (audio = new AudioContext());audio.resume();} catch {}
  }
  sound.onclick=()=>{
    const on=sound.ariaPressed!=='true';
    sound.ariaPressed=String(on);
    write('solicards-look',{...look(),sound:on});
  };
  function strike(hz,delay,duration,volume=.075) {
    if(!audio || sound.ariaPressed!=='true') return;
    const a=audio.currentTime+delay, osc=audio.createOscillator(), gain=audio.createGain();
    osc.type='triangle';osc.frequency.value=hz;
    gain.gain.setValueAtTime(volume,a);
    gain.gain.exponentialRampToValueAtTime(.0001,a+duration);
    osc.connect(gain).connect(audio.destination);osc.start(a);osc.stop(a+duration);
  }
  const expanded=()=>document.fullscreenElement || root.classList.contains('expanded');
  function mark(){full.ariaPressed=String(!!expanded());}
  document.addEventListener('fullscreenchange',mark);
  full.onclick=async()=>{
    if(document.fullscreenElement) return document.exitFullscreen();
    if(!expanded() && root.requestFullscreen) {
      try {await root.requestFullscreen();return;} catch {}
    }
    root.classList.toggle('expanded');mark();
  };
  function print(){ window.print(); }
  const int=(n,max,min=0)=>Number.isInteger(n)&&n>=min&&n<=max;
  function fit() {
     
    for(const box of [$('pieces'),$('kept')]) {
      const n=box?.childElementCount;
      if(!n || !box.clientWidth) continue;
      const w=box.clientWidth, h=box.clientHeight;
      let size=0,cols=1;
      for(let c=1;c<=n;c++) {
        const d=Math.min(w/c,h/Math.ceil(n/c));
        if(d>size){cols=c;size=d;}
      }
      const coin=t.id==='coin';
      const edge=Math.min(coin?280:158,Math.floor(size*(coin ? (n===1 ? .81 : .79) : .65)));
      const cell=Math.min(size,edge*(coin?1.27:1.55));
      const rows=Math.ceil(n/cols);
      [...box.children].forEach((el,i)=>{
        const row=Math.floor(i/cols), length=Math.min(cols,n-row*cols);
        const x=(i%cols-(length-1)/2)*cell, y=(row-(rows-1)/2)*cell;
        Object.assign(el.style,{fontSize:edge+'px',width:edge+'px',height:edge+'px',
          left:(w-edge)/2+x+'px',top:(h-edge)/2+y+'px'});
      });
    }
  }
  new ResizeObserver(fit).observe($('arena'));
  const api=game({$,t,random,strike,prepareSound,fit,int,print,still,send});
  const valid=s=>s && (!$('quantity')||int(s.n,10,1)) && api.valid(s);
  store.register?.(key,valid);
  let linked;
  if(location.hash.startsWith('#play=')){
    try {linked=JSON.parse(decodeURIComponent(location.hash.slice(6)));} catch {}
    history.replaceState(null,'',location.pathname+location.search);
  }
  if(api.result)addEventListener('hashchange',()=>{
    if(location.hash.startsWith('#play='))location.reload();
  });
  const saved=read(key);
  const local=valid(saved)?saved:api.fresh();
  const incoming=valid(linked);
  let s=incoming?(api.restore?.(linked,local)??linked):(api.local?.(local)??local);
  let shelf=api.shelf&&JSON.stringify(local.saved);
  function persist(state) {
    if(!incoming||!api.result)write(key,state);
    else if(api.shelf && JSON.stringify(state.saved)!==shelf){
      shelf=JSON.stringify(state.saved);
      write(key,{...local,saved:state.saved});
    }
  }
  function show(save=true) {
    if($('quantity'))$('quantity').value=s.n;
    api.render(s,run);
    if($('results'))$('results').hidden=!s.history.length;
    fit();
    if(save) persist(s);
  }
  function change(fn) {
    if(busy)return;
    fn(s);show();
  }
  api.bind(change,run);
  if($('quantity'))$('quantity').onchange=e=>change(state=>api.configure(state,+e.target.value));
  $('new').onclick=()=>{
    if(busy)return;
    const reset=()=>{api.stop?.();s=api.fresh(s);show();};
    if(s.history.length || s.names?.some(Boolean) || s.draft || s.prizeDraft || s.text || s.ids?.length) Soli.confirmNew({sure:t.reset,neu:t.reset,keep:t.keep},reset);
    else reset();
  };
  const canonical=document.querySelector('link[rel=canonical]')?.href||location.origin+location.pathname;
  const play=data=>({url:canonical+'#play='+encodeURIComponent(JSON.stringify(data))});
  share.onclick=()=>{
    if(busy)return;
     
    const link=api.link?api.link(s):s, data=api.result?api.result(s):link===null?null:play(link);
    send(data||{url:canonical},share);
  };
  if(api.listLink)$('share-list').onclick=()=>{
    if(!busy)send(play(api.listLink(s)),$('share-list'));
  };
  async function send(data,button) {
    const text=data.url||data.text;
    try {
      if(navigator.share) return await navigator.share(data);
      await navigator.clipboard.writeText(text);
      const note=document.createElement('span');note.className='copied';note.role='status';note.textContent=data.text?t.textCopied:t.copied;
      button.append(note);setTimeout(()=>note.remove(),1900);
    } catch(e) {
      if(e.name==='AbortError')return;
      const box=$('ch-link'), input=box.querySelector('textarea,input');
      input.value=text;box.showModal();input.select();
    }
  };
  async function run(choice){
    if(busy || go?.disabled)return;
    busy=true;
    Soli.played(t.id!=='rps');
    const next=JSON.parse(JSON.stringify(s));
    api.draw(next,choice);
    persist(next);
    prepareSound();
    $('arena').ariaBusy='true';
    if($('verdict'))$('answer').textContent=$('verdict').textContent='';
    const inputs=root.querySelectorAll('select:enabled,input:enabled,textarea:enabled,#duel-link:enabled');
    for(const el of inputs)el.disabled=true;
    try {
      if(!still.matches) await api.animate(s,next);
    } finally {
      s=next;
      busy=false;
      $('arena').ariaBusy='false';
      for(const el of inputs)el.disabled=false;
      show(false);
    }
  }
  if(go)go.onclick=()=>run();
  addEventListener('keydown',e=>{
    if(e.key==='Escape' && root.classList.contains('expanded'))return full.click();
    if(!go || e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.target.closest('input,textarea,select,dialog')||document.querySelector('dialog[open]'))return;
    const digit=Soli.digits(e.key), hold=api.keep && /^\d$/.test(digit);
    if((api.link||api.result) && !hold && e.target.closest('button:not(#go)'))return;
    if(api.keep && e.key==='Enter' && e.target.closest('.piece'))return;
    if(hold) {
      if(!e.repeat)change(state=>api.keep(state,(Number(digit)+9)%10));
    } else if((e.key===' '||e.key==='Enter') && !e.target.closest('a,summary,button:focus:not(#go):not(.piece)')) {
      e.preventDefault();
      if(!e.repeat)run();
    }
  });
   
  const first=()=>show(!!incoming&&!api.result);
  if(api.mount)api.mount(first); else first();
})(function randomBelow(n) {
  const size=2**32;
  if (!Number.isInteger(n) || n<1 || n>size) throw RangeError('range');
  const limit=size-size%n, word=new Uint32Array(1);
  do crypto.getRandomValues(word); while(word[0]>=limit);
  return word[0]%n;
},({$,t:cfg,random,strike})=>{
  const t=cfg.t, rules=ideas(ideaWords,random,cfg.initial);
  const el=id=>$('idea-'+id);
  const put=(key,text='')=>Soli.write(el(key),text);
  const pad=el('pad'), ink=pad.getContext('2d');
  let lines=[],pointer=null,timer,update;
  function paint(line){
    ink.lineCap=ink.lineJoin='round';
    ink.lineWidth=7;
    ink.strokeStyle='#253d60';
    ink.beginPath();
    ink.moveTo(...line[0]);
    for(const point of line)ink.lineTo(...point);
    ink.stroke();
  }
  function redraw(){
    ink.clearRect(0,0,pad.width,pad.height);
    for(const line of lines)paint(line);
    el('clear').disabled=el('undo').disabled=!lines.length;
  }
  function clear(){pointer=null;lines=[];redraw();}
  function trace(e){
    if(pointer!==e.pointerId)return;
    const rect=pad.getBoundingClientRect();
    const p=[(e.clientX-rect.left)*pad.width/rect.width,(e.clientY-rect.top)*pad.height/rect.height];
    const line=lines.at(-1);
    paint([line.at(-1)||p,p]);
    line.push(p);
  }
  pad.onpointerdown=e=>{
    if(pointer!==null||e.button!==0||!e.isPrimary)return;
    pointer=e.pointerId;
    Soli.moved?.();
    pad.setPointerCapture(pointer);
    lines.push([]);
    trace(e);
    el('clear').disabled=el('undo').disabled=false;
  };
  pad.onpointermove=trace;
  pad.onpointerup=e=>{if(pointer===e.pointerId){trace(e);pointer=null;}};
  pad.onpointercancel=e=>{if(pointer===e.pointerId){pointer=null;lines.pop();redraw();}};
  pad.onlostpointercapture=e=>{if(pointer===e.pointerId)pointer=null;};
  el('undo').onclick=()=>{if(pointer===null){lines.pop();redraw();}};
  el('clear').onclick=clear;
  function bind(change){
    update=change;
    for(const key of ['level','group'])if(el(key))el(key).onchange=e=>change(s=>{
      s[key]=key==='level'?Number(e.target.value):e.target.value;
      rules.draw(s);
    });
    el('sketch').onclick=()=>change(s=>{Soli.played(true);s.phase='sketch';});
    for(const mode of Object.keys(t.modes))el(mode).onclick=()=>change(s=>{
      Soli.played(true); Soli.round?.();
      rules.start(s,mode);
    });
  }
  function clock(until){
    const ms=until-Date.now(), left=Math.max(0,Math.ceil(ms/1000));
    put('clock',Math.floor(left/60)+':'+String(left%60).padStart(2,'0'));
    if(ms>0)timer=setTimeout(()=>clock(until),ms-(left-1)*1000+5);
    else {
      strike(440,0,.2);
      update(s=>{s.phase='judge';});
    }
  }
  function back(s){
    if(s.phase!=='sketch')rules.draw(s);
    s.phase='pick';
    s.mode='';
  }
  function render(s){
    clearTimeout(timer);
    const {phase,mode,word,points,turn}=s;
    const team=t.teams[turn%2],fill=(line,value=team)=>line.replace('{}',value);
    const picking=phase==='pick', sketch=phase==='sketch', ended=phase==='end';
    const drawing=phase==='pad'||mode==='draw'&&['judge','result','end'].includes(phase)&&lines.length>0;
    const focus=document.activeElement;
    const previous=$('arena').dataset.phase;
    $('arena').dataset.phase=phase;
    el('pick').hidden=!picking;
    $('go').disabled=!picking;
    el('play').hidden=picking;
    el('paper').hidden=!sketch&&!drawing;
    pad.style.pointerEvents=sketch||phase==='pad'?'auto':'none';
    el('paper').lastElementChild.hidden=!sketch&&phase!=='pad';
    if(el('paper').hidden)clear();
    put('name',picking?word:'');
    el('name').dataset.size=word.length>22?'scene':word.length>10?'long':'short';
    const image=el('image');
    image.hidden=!picking||!cfg.art[word];
    if(!image.hidden)image.src=cfg.art[word];
    else image.removeAttribute('src');
    if(picking){
      if(el('group'))el('group').value=s.group;
      el('level').value=s.level;
      el('play').querySelectorAll('[role=status] > *').forEach(x=>Soli.write(x,''));
      if(previous!=='pick')$('go').focus({preventScroll:true});
      return;
    }
    const controls=el('controls'), footer=el('footer');
    controls.replaceChildren();
    footer.replaceChildren();
    function action(key,fn,below=false){
      const b=document.createElement('button');
      b.textContent=t[key];
      b.id='idea-'+key;
      if(below)b.className='idea-link';
      else if(!controls.childElementCount)b.className='idea-primary';
      b.onclick=()=>{
        if(['count','got','miss','yes','no'].includes(key)) Soli.moved?.();
        if(key==='again') Soli.round?.();
        update(fn);
      };
      (below?footer:controls).append(b);
    }
    const timed=phase==='clue'||phase==='pad';
    el('score').hidden=sketch;
    el('clock').hidden=!timed;
    put('score',sketch?'':t.teams[0]+' '+points[0]+'   ·   '+fill(t.round,1+Math.floor(turn/2))+'   ·   '+t.teams[1]+' '+points[1]);
    put('word',phase==='pad'||phase==='pass'?'':word);
    put('title');
    put('tip');
    if(sketch)action('back',back);
    else if(phase==='pass'){
      put('title',t.modes[mode]);
      put('word',fill(t.pass));
      put('tip',t.private);
      action('show',state=>rules.reveal(state,Date.now()));
    }else if(timed){
      put('title',drawing?'':fill(t.turnOf));
      put('tip',drawing?'':t.clues[mode]);
      if(mode==='draw'&&!drawing)action('drawNow',state=>{state.phase='pad';});
      else {
        if(mode==='ask'){
          put('title',t.left+' '+(20-s.questions));
          action('count',rules.count);
        }
        action('got',state=>rules.score(state,true));
      }
      action('miss',state=>rules.score(state,false));
    }else if(phase==='judge'){
      put('tip',s.questions===20?t.last:t.time);
      action('yes',state=>rules.score(state,true));
      action('no',state=>rules.score(state,false));
    }else if(phase==='result'||ended){
      Soli.told?.(false);
      const result=s.got?fill(t.point):t.none;
      if(ended){
        const outcome=points[0]===points[1]?t.tie:fill(t.winner,t.teams[Number(points[1]>points[0])]);
        put('tip',result+' '+outcome);
        action('again',state=>rules.start(state,mode));
        action('back',back);
      }else{
        put('tip',result);
        action('nextTurn',state=>{ Soli.round?.(); rules.advance(state); });
      }
      action('undoScore',state=>{
        if(state.got)state.points[turn%2]--;
        rules.score(state,!state.got);
      });
    }
    if(!sketch&&!ended)action('leave',()=>Soli.confirmNew({sure:t.confirm,neu:t.leave,keep:t.stay},()=>update(back)),true);
    if(focus?.id==='idea-count'&&el('count'))el('count').focus({preventScroll:true});
    else if(previous!==phase)controls.firstElementChild.focus({preventScroll:true});
    if(timed)clock(s.until);
  }
   
  function restore(shared,local){
    if(shared.phase!=='pick'||['pick','sketch','end'].includes(local.phase))return rules.restore(shared,local);
    queueMicrotask(()=>Soli.confirmNew({sure:t.confirm,neu:t.leave,keep:t.stay},
      ()=>update(s=>Object.assign(s,rules.restore(shared,s)))));
    return local;
  }
  return {...rules,restore,render,bind,animate(){strike(520,0,.075);}};
}
);