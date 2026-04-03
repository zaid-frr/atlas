
function getApiKey(){ return localStorage.getItem('groq_api_key')||''; }
function setApiKey(k){ localStorage.setItem('groq_api_key',k.trim()); }

async function callGroq(messages, maxTokens){
  var key = getApiKey();
  if(!key) throw new Error('API_KEY_MISSING');
  var body = JSON.stringify({model:'llama3-8b-8192', max_tokens:maxTokens||800, messages:messages});
  // Try local proxy first, then direct
  var res;
  try {
    var pr = await fetch('/api/groq',{method:'POST',headers:{'Content-Type':'application/json','X-Groq-Key':key},body:body});
    if(pr.status===404 || pr.status===405) throw new Error('no proxy');
    res = pr;
  } catch(e){
    res = await fetch('https://api.groq.com/openai/v1/chat/completions',{
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},
      body:body
    });
  }
  if(!res.ok){
    var e=await res.json().catch(function(){return{};});
    var msg=(e.error&&e.error.message)||('API Error '+res.status);
    if(res.status===401) msg='Invalid Groq API key. Please check your key.';
    if(res.status===429) msg='Rate limit hit. Please wait and try again.';
    throw new Error(msg);
  }
  var d=await res.json();
  if(!d.choices||!d.choices.length) throw new Error('Empty response from AI');
  return d.choices[0].message.content||'';
}

function openApiKeyModal(){
  var m=document.getElementById('apiKeyModal');
  if(m){document.getElementById('apiKeyInput').value=getApiKey();m.style.display='flex';setTimeout(function(){m.style.opacity='1';},10);}
}
function closeApiKeyModal(){
  var m=document.getElementById('apiKeyModal');
  if(m){m.style.opacity='0';setTimeout(function(){m.style.display='none';},200);}
}
function saveApiKey(){
  var k=document.getElementById('apiKeyInput').value.trim();
  if(!k){alert('Please enter your Groq API key (starts with gsk_)');return;}
  setApiKey(k);closeApiKeyModal();
  var t=document.createElement('div');
  t.style.cssText='position:fixed;bottom:1.5rem;right:1.5rem;background:#10b981;color:#fff;padding:.7rem 1.2rem;border-radius:12px;font-weight:700;font-size:.85rem;z-index:99999;box-shadow:0 8px 24px rgba(0,0,0,.3);';
  t.textContent='✅ Groq API Key saved! AI features enabled.';
  document.body.appendChild(t);
  setTimeout(function(){t.remove();},3000);
}

const countries = [
{name:"Algeria",flag:"🇩🇿",capital:"Algiers",region:"Africa",continent:"Africa",population:"45M",area:"2.38M km²",language:"Arabic/Berber",currency:"Algerian Dinar (DZD)",climate:"Desert/Mediterranean",gdp:"$191B",timezone:"UTC+1",landmark:"Sahara Desert",funfact:"Algeria is the largest country in Africa by area.",food:"Couscous, Mechoui",government:"Presidential Republic",independence:"1962",religion:"Islam",sport:"Football"},
{name:"Angola",flag:"🇦🇴",capital:"Luanda",region:"Africa",continent:"Africa",population:"34M",area:"1.25M km²",language:"Portuguese",currency:"Kwanza (AOA)",climate:"Tropical",gdp:"$75B",timezone:"UTC+1",landmark:"Kalandula Falls",funfact:"Angola has one of the fastest-growing economies in sub-Saharan Africa.",food:"Moamba, Funje",government:"Presidential Republic",independence:"1975",religion:"Christianity",sport:"Football"},
{name:"Benin",flag:"🇧🇯",capital:"Porto-Novo",region:"Africa",continent:"Africa",population:"13M",area:"112K km²",language:"French",currency:"West African CFA Franc",climate:"Tropical",gdp:"$17B",timezone:"UTC+1",landmark:"Royal Palaces of Abomey",funfact:"Benin is the birthplace of Voodoo religion.",food:"Akassa, Kluklui",government:"Presidential Republic",independence:"1960",religion:"Christianity/Voodoo",sport:"Football"},
{name:"Botswana",flag:"🇧🇼",capital:"Gaborone",region:"Africa",continent:"Africa",population:"2.6M",area:"581K km²",language:"English/Setswana",currency:"Botswana Pula (BWP)",climate:"Semi-arid",gdp:"$20B",timezone:"UTC+2",landmark:"Okavango Delta",funfact:"Botswana is one of Africa's most stable democracies and a major diamond producer.",food:"Seswaa, Bogobe",government:"Parliamentary Republic",independence:"1966",religion:"Christianity",sport:"Football"},
{name:"Burkina Faso",flag:"🇧🇫",capital:"Ouagadougou",region:"Africa",continent:"Africa",population:"22M",area:"274K km²",language:"French",currency:"West African CFA Franc",climate:"Semi-arid",gdp:"$19B",timezone:"UTC",landmark:"Sindou Peaks",funfact:"Burkina Faso means 'Land of Upright People'.",food:"Tô, Riz Gras",government:"Military Junta",independence:"1960",religion:"Islam",sport:"Football"},
{name:"Cameroon",flag:"🇨🇲",capital:"Yaoundé",region:"Africa",continent:"Africa",population:"27M",area:"475K km²",language:"French/English",currency:"Central African CFA Franc",climate:"Tropical",gdp:"$45B",timezone:"UTC+1",landmark:"Mount Cameroon",funfact:"Cameroon is known as 'Africa in miniature' for its geographic diversity.",food:"Ndolé, Fufu",government:"Presidential Republic",independence:"1960",religion:"Christianity/Islam",sport:"Football"},
{name:"Côte d'Ivoire",flag:"🇨🇮",capital:"Yamoussoukro",region:"Africa",continent:"Africa",population:"27M",area:"322K km²",language:"French",currency:"West African CFA Franc",climate:"Tropical",gdp:"$70B",timezone:"UTC",landmark:"Basilica of Our Lady of Peace",funfact:"Côte d'Ivoire is the world's largest cocoa producer.",food:"Attiéké, Kedjenou",government:"Presidential Republic",independence:"1960",religion:"Islam/Christianity",sport:"Football"},
{name:"DR Congo",flag:"🇨🇩",capital:"Kinshasa",region:"Africa",continent:"Africa",population:"100M",area:"2.34M km²",language:"French",currency:"Congolese Franc (CDF)",climate:"Tropical",gdp:"$65B",timezone:"UTC+1",landmark:"Congo River",funfact:"The Congo River is the world's deepest river, reaching over 220 metres.",food:"Fufu, Moambe",government:"Presidential Republic",independence:"1960",religion:"Christianity",sport:"Football"},
{name:"Egypt",flag:"🇪🇬",capital:"Cairo",region:"Africa",continent:"Africa",population:"104M",area:"1M km²",language:"Arabic",currency:"Egyptian Pound (EGP)",climate:"Desert",gdp:"$476B",timezone:"UTC+2",landmark:"Pyramids of Giza",funfact:"The ancient Egyptians invented toothpaste, breath mints, and the 365-day calendar.",food:"Koshari, Ful Medames",government:"Presidential Republic",independence:"1922",religion:"Islam",sport:"Football"},
{name:"Ethiopia",flag:"🇪🇹",capital:"Addis Ababa",region:"Africa",continent:"Africa",population:"120M",area:"1.1M km²",language:"Amharic",currency:"Ethiopian Birr (ETB)",climate:"Tropical Highland",gdp:"$127B",timezone:"UTC+3",landmark:"Simien Mountains",funfact:"Ethiopia is the only African country never colonised by a European power (except briefly by Italy).",food:"Injera, Doro Wat",government:"Federal Republic",independence:"Ancient",religion:"Christianity/Islam",sport:"Athletics"},
{name:"Ghana",flag:"🇬🇭",capital:"Accra",region:"Africa",continent:"Africa",population:"33M",area:"238K km²",language:"English",currency:"Ghanaian Cedi (GHS)",climate:"Tropical",gdp:"$77B",timezone:"UTC",landmark:"Cape Coast Castle",funfact:"Ghana was the first sub-Saharan African country to gain independence, in 1957.",food:"Jollof Rice, Fufu",government:"Presidential Republic",independence:"1957",religion:"Christianity",sport:"Football"},
{name:"Kenya",flag:"🇰🇪",capital:"Nairobi",region:"Africa",continent:"Africa",population:"55M",area:"580K km²",language:"Swahili/English",currency:"Kenyan Shilling (KES)",climate:"Tropical",gdp:"$113B",timezone:"UTC+3",landmark:"Maasai Mara",funfact:"Kenya is home to the Great Rift Valley, one of Earth's most dramatic geological formations.",food:"Ugali, Nyama Choma",government:"Presidential Republic",independence:"1963",religion:"Christianity",sport:"Athletics"},
{name:"Libya",flag:"🇱🇾",capital:"Tripoli",region:"Africa",continent:"Africa",population:"7M",area:"1.76M km²",language:"Arabic",currency:"Libyan Dinar (LYD)",climate:"Desert",gdp:"$34B",timezone:"UTC+2",landmark:"Leptis Magna",funfact:"About 90% of Libya is covered by the Sahara Desert.",food:"Bazin, Sharba",government:"Transitional",independence:"1951",religion:"Islam",sport:"Football"},
{name:"Madagascar",flag:"🇲🇬",capital:"Antananarivo",region:"Africa",continent:"Africa",population:"28M",area:"587K km²",language:"Malagasy/French",currency:"Malagasy Ariary (MGA)",climate:"Tropical",gdp:"$14B",timezone:"UTC+3",landmark:"Avenue of the Baobabs",funfact:"Madagascar is home to 90% of all lemur species, found nowhere else on Earth.",food:"Romazava, Ravitoto",government:"Presidential Republic",independence:"1960",religion:"Christianity",sport:"Football"},
{name:"Morocco",flag:"🇲🇦",capital:"Rabat",region:"Africa",continent:"Africa",population:"37M",area:"710K km²",language:"Arabic/French",currency:"Moroccan Dirham (MAD)",climate:"Mediterranean/Desert",gdp:"$142B",timezone:"UTC+1",landmark:"Medina of Fez",funfact:"Morocco's University of al-Qarawiyyin (founded 859 AD) is the world's oldest continuously operating university.",food:"Tagine, Couscous",government:"Constitutional Monarchy",independence:"1956",religion:"Islam",sport:"Football"},
{name:"Mozambique",flag:"🇲🇿",capital:"Maputo",region:"Africa",continent:"Africa",population:"32M",area:"801K km²",language:"Portuguese",currency:"Mozambican Metical (MZN)",climate:"Tropical",gdp:"$15B",timezone:"UTC+2",landmark:"Bazaruto Archipelago",funfact:"Mozambique has one of the longest coastlines in Africa at 2,470 km.",food:"Piri-piri prawns, Matapa",government:"Presidential Republic",independence:"1975",religion:"Christianity/Islam",sport:"Football"},
{name:"Nigeria",flag:"🇳🇬",capital:"Abuja",region:"Africa",continent:"Africa",population:"220M",area:"924K km²",language:"English",currency:"Nigerian Naira (NGN)",climate:"Tropical",gdp:"$477B",timezone:"UTC+1",landmark:"Zuma Rock",funfact:"Nigeria has more than 500 ethnic groups and is the most populous country in Africa.",food:"Jollof Rice, Suya",government:"Federal Presidential Republic",independence:"1960",religion:"Christianity/Islam",sport:"Football"},
{name:"Rwanda",flag:"🇷🇼",capital:"Kigali",region:"Africa",continent:"Africa",population:"13M",area:"26K km²",language:"Kinyarwanda/French/English",currency:"Rwandan Franc (RWF)",climate:"Tropical",gdp:"$11B",timezone:"UTC+2",landmark:"Volcanoes National Park",funfact:"Rwanda has the highest proportion of women in parliament of any country in the world.",food:"Isombe, Ugali",government:"Presidential Republic",independence:"1962",religion:"Christianity",sport:"Football"},
{name:"Senegal",flag:"🇸🇳",capital:"Dakar",region:"Africa",continent:"Africa",population:"17M",area:"196K km²",language:"French/Wolof",currency:"West African CFA Franc",climate:"Tropical",gdp:"$28B",timezone:"UTC",landmark:"Goree Island",funfact:"Senegal is known as the 'Gateway to West Africa' and has one of the region's most stable democracies.",food:"Thieboudienne, Yassa",government:"Presidential Republic",independence:"1960",religion:"Islam",sport:"Football/Wrestling"},
{name:"South Africa",flag:"🇿🇦",capital:"Pretoria",region:"Africa",continent:"Africa",population:"60M",area:"1.22M km²",language:"11 Official Languages",currency:"South African Rand (ZAR)",climate:"Varied",gdp:"$405B",timezone:"UTC+2",landmark:"Table Mountain",funfact:"South Africa is the only country with three capitals: Pretoria, Cape Town, and Bloemfontein.",food:"Braai, Bobotie",government:"Presidential Republic",independence:"1910",religion:"Christianity",sport:"Rugby/Cricket/Football"},
{name:"Sudan",flag:"🇸🇩",capital:"Khartoum",region:"Africa",continent:"Africa",population:"44M",area:"1.86M km²",language:"Arabic/English",currency:"Sudanese Pound (SDG)",climate:"Desert",gdp:"$35B",timezone:"UTC+3",landmark:"Meroe Pyramids",funfact:"Sudan has more ancient pyramids than Egypt — over 200 scattered across the desert.",food:"Ful Medames, Kisra",government:"Transitional",independence:"1956",religion:"Islam",sport:"Football"},
{name:"Tanzania",flag:"🇹🇿",capital:"Dodoma",region:"Africa",continent:"Africa",population:"63M",area:"945K km²",language:"Swahili/English",currency:"Tanzanian Shilling (TZS)",climate:"Tropical",gdp:"$76B",timezone:"UTC+3",landmark:"Mount Kilimanjaro",funfact:"Tanzania is home to Mount Kilimanjaro, Africa's highest peak at 5,895 metres.",food:"Ugali, Pilau",government:"Presidential Republic",independence:"1961",religion:"Christianity/Islam",sport:"Football"},
{name:"Tunisia",flag:"🇹🇳",capital:"Tunis",region:"Africa",continent:"Africa",population:"12M",area:"163K km²",language:"Arabic/French",currency:"Tunisian Dinar (TND)",climate:"Mediterranean",gdp:"$47B",timezone:"UTC+1",landmark:"Carthage Ruins",funfact:"Tunisia sparked the Arab Spring in 2010, inspiring revolutions across the Middle East.",food:"Couscous, Brik",government:"Presidential Republic",independence:"1956",religion:"Islam",sport:"Football"},
{name:"Uganda",flag:"🇺🇬",capital:"Kampala",region:"Africa",continent:"Africa",population:"47M",area:"241K km²",language:"English/Swahili",currency:"Ugandan Shilling (UGX)",climate:"Tropical",gdp:"$45B",timezone:"UTC+3",landmark:"Bwindi Impenetrable Forest",funfact:"Uganda is home to half of the world's remaining mountain gorillas.",food:"Matoke, Rolex",government:"Presidential Republic",independence:"1962",religion:"Christianity",sport:"Football"},
{name:"Zimbabwe",flag:"🇿🇼",capital:"Harare",region:"Africa",continent:"Africa",population:"16M",area:"390K km²",language:"16 Official Languages",currency:"Zimbabwe Dollar (ZWL)",climate:"Tropical",gdp:"$22B",timezone:"UTC+2",landmark:"Victoria Falls",funfact:"Victoria Falls (Mosi-oa-Tunya) is the world's largest waterfall by total flow.",food:"Sadza, Nyama",government:"Presidential Republic",independence:"1980",religion:"Christianity",sport:"Cricket/Football"},
{name:"Argentina",flag:"🇦🇷",capital:"Buenos Aires",region:"Americas",continent:"South America",population:"45M",area:"2.78M km²",language:"Spanish",currency:"Argentine Peso (ARS)",climate:"Varied",gdp:"$630B",timezone:"UTC-3",landmark:"Iguazú Falls",funfact:"Argentina is the birthplace of the tango dance and one of the world's largest beef exporters.",food:"Asado, Empanadas",government:"Federal Presidential Republic",independence:"1816",religion:"Christianity",sport:"Football"},
{name:"Bolivia",flag:"🇧🇴",capital:"Sucre",region:"Americas",continent:"South America",population:"12M",area:"1.1M km²",language:"Spanish/Quechua/Aymara",currency:"Boliviano (BOB)",climate:"Varied",gdp:"$44B",timezone:"UTC-4",landmark:"Salar de Uyuni",funfact:"Bolivia's Salar de Uyuni is the world's largest salt flat, covering 10,000 km².",food:"Salteñas, Anticuchos",government:"Presidential Republic",independence:"1825",religion:"Christianity",sport:"Football"},
{name:"Brazil",flag:"🇧🇷",capital:"Brasília",region:"Americas",continent:"South America",population:"215M",area:"8.51M km²",language:"Portuguese",currency:"Brazilian Real (BRL)",climate:"Tropical",gdp:"$1.9T",timezone:"UTC-3",landmark:"Amazon Rainforest",funfact:"Brazil is home to the world's largest rainforest, covering over 5.5 million km².",food:"Feijoada, Churrasco",government:"Federal Presidential Republic",independence:"1822",religion:"Christianity",sport:"Football"},
{name:"Canada",flag:"🇨🇦",capital:"Ottawa",region:"Americas",continent:"North America",population:"38M",area:"9.98M km²",language:"English/French",currency:"Canadian Dollar (CAD)",climate:"Continental",gdp:"$2.1T",timezone:"UTC-5",landmark:"Niagara Falls",funfact:"Canada has the longest coastline in the world at over 202,080 km.",food:"Poutine, Maple Syrup",government:"Federal Parliamentary Democracy",independence:"1867",religion:"Christianity",sport:"Ice Hockey"},
{name:"Chile",flag:"🇨🇱",capital:"Santiago",region:"Americas",continent:"South America",population:"19M",area:"756K km²",language:"Spanish",currency:"Chilean Peso (CLP)",climate:"Varied",gdp:"$300B",timezone:"UTC-4",landmark:"Easter Island",funfact:"Chile is the world's longest country, stretching 4,300 km from north to south.",food:"Empanadas, Cazuela",government:"Presidential Republic",independence:"1818",religion:"Christianity",sport:"Football"},
{name:"Colombia",flag:"🇨🇴",capital:"Bogotá",region:"Americas",continent:"South America",population:"51M",area:"1.14M km²",language:"Spanish",currency:"Colombian Peso (COP)",climate:"Tropical",gdp:"$343B",timezone:"UTC-5",landmark:"Ciudad Perdida",funfact:"Colombia is the only South American country with coastlines on both the Pacific and Atlantic Oceans.",food:"Bandeja Paisa, Arepas",government:"Presidential Republic",independence:"1810",religion:"Christianity",sport:"Football/Cycling"},
{name:"Cuba",flag:"🇨🇺",capital:"Havana",region:"Americas",continent:"North America",population:"11M",area:"109K km²",language:"Spanish",currency:"Cuban Peso (CUP)",climate:"Tropical",gdp:"$100B",timezone:"UTC-5",landmark:"Old Havana",funfact:"Cuba has one of the highest literacy rates in the world at 99.8%.",food:"Ropa Vieja, Moros y Cristianos",government:"Socialist Republic",independence:"1898",religion:"Christianity",sport:"Baseball/Boxing"},
{name:"Ecuador",flag:"🇪🇨",capital:"Quito",region:"Americas",continent:"South America",population:"18M",area:"283K km²",language:"Spanish",currency:"US Dollar (USD)",climate:"Tropical",gdp:"$107B",timezone:"UTC-5",landmark:"Galápagos Islands",funfact:"Ecuador is named after the Equator, which runs through the country.",food:"Ceviche, Seco de Pollo",government:"Presidential Republic",independence:"1822",religion:"Christianity",sport:"Football"},
{name:"Guatemala",flag:"🇬🇹",capital:"Guatemala City",region:"Americas",continent:"North America",population:"17M",area:"108K km²",language:"Spanish",currency:"Guatemalan Quetzal (GTQ)",climate:"Tropical",gdp:"$86B",timezone:"UTC-6",landmark:"Tikal",funfact:"Guatemala is the cradle of Mayan civilisation, with ruins at Tikal over 2,000 years old.",food:"Pepián, Tamales",government:"Presidential Republic",independence:"1821",religion:"Christianity",sport:"Football"},
{name:"Haiti",flag:"🇭🇹",capital:"Port-au-Prince",region:"Americas",continent:"North America",population:"11M",area:"27K km²",language:"Haitian Creole/French",currency:"Haitian Gourde (HTG)",climate:"Tropical",gdp:"$21B",timezone:"UTC-5",landmark:"Citadelle Laferrière",funfact:"Haiti was the first Black republic and the first country to gain independence through a slave revolt in 1804.",food:"Griot, Diri ak Djon Djon",government:"Presidential Republic",independence:"1804",religion:"Christianity/Voodoo",sport:"Football"},
{name:"Jamaica",flag:"🇯🇲",capital:"Kingston",region:"Americas",continent:"North America",population:"3M",area:"10.9K km²",language:"English/Patois",currency:"Jamaican Dollar (JMD)",climate:"Tropical",gdp:"$16B",timezone:"UTC-5",landmark:"Blue Mountains",funfact:"Jamaica is the birthplace of reggae music and Bob Marley.",food:"Jerk Chicken, Ackee & Saltfish",government:"Parliamentary Democracy",independence:"1962",religion:"Christianity",sport:"Athletics/Cricket"},
{name:"Mexico",flag:"🇲🇽",capital:"Mexico City",region:"Americas",continent:"North America",population:"128M",area:"1.96M km²",language:"Spanish",currency:"Mexican Peso (MXN)",climate:"Tropical/Arid",gdp:"$1.3T",timezone:"UTC-6",landmark:"Chichen Itza",funfact:"Mexico City is built on top of the ancient Aztec city of Tenochtitlan, on a lake.",food:"Tacos, Guacamole",government:"Federal Presidential Republic",independence:"1810",religion:"Christianity",sport:"Football"},
{name:"Panama",flag:"🇵🇦",capital:"Panama City",region:"Americas",continent:"North America",population:"4.4M",area:"75K km²",language:"Spanish",currency:"Panamanian Balboa (PAB)",climate:"Tropical",gdp:"$70B",timezone:"UTC-5",landmark:"Panama Canal",funfact:"The Panama Canal connects the Atlantic and Pacific Oceans and handles over 12,000 ships per year.",food:"Sancocho, Ceviche",government:"Presidential Republic",independence:"1903",religion:"Christianity",sport:"Baseball/Football"},
{name:"Paraguay",flag:"🇵🇾",capital:"Asunción",region:"Americas",continent:"South America",population:"7.4M",area:"406K km²",language:"Spanish/Guaraní",currency:"Paraguayan Guaraní (PYG)",climate:"Subtropical",gdp:"$43B",timezone:"UTC-4",landmark:"Jesuit Ruins of Trinidad",funfact:"Paraguay is one of only two landlocked countries in South America.",food:"Sopa Paraguaya, Chipa",government:"Presidential Republic",independence:"1811",religion:"Christianity",sport:"Football"},
{name:"Peru",flag:"🇵🇪",capital:"Lima",region:"Americas",continent:"South America",population:"33M",area:"1.29M km²",language:"Spanish/Quechua",currency:"Peruvian Sol (PEN)",climate:"Varied",gdp:"$240B",timezone:"UTC-5",landmark:"Machu Picchu",funfact:"Peru is the birthplace of over 3,000 potato varieties, all originating in the Andes mountains.",food:"Ceviche, Lomo Saltado",government:"Presidential Republic",independence:"1821",religion:"Christianity",sport:"Football"},
{name:"USA",flag:"🇺🇸",capital:"Washington D.C.",region:"Americas",continent:"North America",population:"335M",area:"9.83M km²",language:"English",currency:"US Dollar (USD)",climate:"Varied",gdp:"$27T",timezone:"UTC-5 to -8",landmark:"Grand Canyon",funfact:"The US has produced more Nobel Prize winners than any other country in the world.",food:"Burgers, BBQ",government:"Federal Presidential Republic",independence:"1776",religion:"Christianity",sport:"American Football/Baseball"},
{name:"Uruguay",flag:"🇺🇾",capital:"Montevideo",region:"Americas",continent:"South America",population:"3.5M",area:"176K km²",language:"Spanish",currency:"Uruguayan Peso (UYU)",climate:"Temperate",gdp:"$67B",timezone:"UTC-3",landmark:"Colonia del Sacramento",funfact:"Uruguay was the first country in the world to legalise recreational cannabis.",food:"Asado, Chivito",government:"Presidential Republic",independence:"1825",religion:"Christianity",sport:"Football"},
{name:"Venezuela",flag:"🇻🇪",capital:"Caracas",region:"Americas",continent:"South America",population:"28M",area:"916K km²",language:"Spanish",currency:"Venezuelan Bolívar (VES)",climate:"Tropical",gdp:"$95B",timezone:"UTC-4",landmark:"Angel Falls",funfact:"Angel Falls in Venezuela is the world's highest uninterrupted waterfall at 979 metres.",food:"Arepa, Pabellón Criollo",government:"Presidential Republic",independence:"1811",religion:"Christianity",sport:"Baseball/Football"},
{name:"Afghanistan",flag:"🇦🇫",capital:"Kabul",region:"Asia",continent:"Asia",population:"40M",area:"652K km²",language:"Dari/Pashto",currency:"Afghan Afghani (AFN)",climate:"Continental/Semi-arid",gdp:"$14B",timezone:"UTC+4:30",landmark:"Band-e-Amir Lakes",funfact:"Afghanistan is one of the world's largest producers of pomegranates and saffron.",food:"Kabuli Palaw, Bolani",government:"Islamic Emirate",independence:"1919",religion:"Islam",sport:"Buzkashi/Cricket"},
{name:"Bangladesh",flag:"🇧🇩",capital:"Dhaka",region:"Asia",continent:"Asia",population:"170M",area:"147K km²",language:"Bengali",currency:"Bangladeshi Taka (BDT)",climate:"Tropical",gdp:"$460B",timezone:"UTC+6",landmark:"Sundarbans",funfact:"Bangladesh is home to the Sundarbans, the world's largest mangrove forest.",food:"Hilsa Fish Curry, Biryani",government:"Parliamentary Republic",independence:"1971",religion:"Islam",sport:"Cricket"},
{name:"Cambodia",flag:"🇰🇭",capital:"Phnom Penh",region:"Asia",continent:"Asia",population:"17M",area:"181K km²",language:"Khmer",currency:"Cambodian Riel (KHR)",climate:"Tropical",gdp:"$29B",timezone:"UTC+7",landmark:"Angkor Wat",funfact:"Angkor Wat is the world's largest religious monument, covering 162 hectares.",food:"Fish Amok, Lok Lak",government:"Constitutional Monarchy",independence:"1953",religion:"Buddhism",sport:"Football/Sepak Takraw"},
{name:"China",flag:"🇨🇳",capital:"Beijing",region:"Asia",continent:"Asia",population:"1.4B",area:"9.6M km²",language:"Mandarin",currency:"Chinese Yuan (CNY)",climate:"Varied",gdp:"$18T",timezone:"UTC+8",landmark:"Great Wall of China",funfact:"China has the world's oldest continuous civilisation and invented paper, printing, gunpowder, and the compass.",food:"Dim Sum, Peking Duck",government:"Communist Party",independence:"Ancient",religion:"Buddhism/Taoism",sport:"Table Tennis/Badminton"},
{name:"India",flag:"🇮🇳",capital:"New Delhi",region:"Asia",continent:"Asia",population:"1.4B",area:"3.29M km²",language:"Hindi/English",currency:"Indian Rupee (INR)",climate:"Varied",gdp:"$3.5T",timezone:"UTC+5:30",landmark:"Taj Mahal",funfact:"India invented the number zero, chess, and the decimal number system.",food:"Biryani, Butter Chicken",government:"Federal Parliamentary Republic",independence:"1947",religion:"Hinduism",sport:"Cricket"},
{name:"Indonesia",flag:"🇮🇩",capital:"Jakarta",region:"Asia",continent:"Asia",population:"277M",area:"1.9M km²",language:"Indonesian",currency:"Indonesian Rupiah (IDR)",climate:"Tropical",gdp:"$1.4T",timezone:"UTC+7 to +9",landmark:"Borobudur Temple",funfact:"Indonesia is the world's largest archipelago with over 17,000 islands.",food:"Nasi Goreng, Satay",government:"Presidential Republic",independence:"1945",religion:"Islam",sport:"Badminton"},
{name:"Iran",flag:"🇮🇷",capital:"Tehran",region:"Asia",continent:"Asia",population:"87M",area:"1.65M km²",language:"Persian",currency:"Iranian Rial (IRR)",climate:"Arid/Semi-arid",gdp:"$365B",timezone:"UTC+3:30",landmark:"Persepolis",funfact:"Iran (Persia) is home to one of the world's oldest civilisations, over 7,000 years old.",food:"Ghormeh Sabzi, Chelo Kebab",government:"Islamic Republic",independence:"1979",religion:"Islam",sport:"Football/Wrestling"},
{name:"Iraq",flag:"🇮🇶",capital:"Baghdad",region:"Asia",continent:"Asia",population:"42M",area:"438K km²",language:"Arabic/Kurdish",currency:"Iraqi Dinar (IQD)",climate:"Desert",gdp:"$264B",timezone:"UTC+3",landmark:"Ancient Babylon",funfact:"Iraq (Mesopotamia) is known as the 'Cradle of Civilisation' — writing was invented here.",food:"Masgouf, Kleicha",government:"Federal Parliamentary Republic",independence:"1932",religion:"Islam",sport:"Football"},
{name:"Japan",flag:"🇯🇵",capital:"Tokyo",region:"Asia",continent:"Asia",population:"124M",area:"377K km²",language:"Japanese",currency:"Japanese Yen (JPY)",climate:"Temperate",gdp:"$4.2T",timezone:"UTC+9",landmark:"Mount Fuji",funfact:"Japan has more vending machines per person than any other country — about 1 per 23 people.",food:"Sushi, Ramen",government:"Constitutional Monarchy",independence:"660 BC",religion:"Shinto/Buddhism",sport:"Baseball/Sumo"},
{name:"Jordan",flag:"🇯🇴",capital:"Amman",region:"Asia",continent:"Asia",population:"10M",area:"89K km²",language:"Arabic",currency:"Jordanian Dinar (JOD)",climate:"Desert",gdp:"$48B",timezone:"UTC+2",landmark:"Petra",funfact:"Petra, the 'Rose City', was carved directly into rose-red cliffs by the Nabataeans over 2,000 years ago.",food:"Mansaf, Falafel",government:"Constitutional Monarchy",independence:"1946",religion:"Islam",sport:"Football"},
{name:"Kazakhstan",flag:"🇰🇿",capital:"Nur-Sultan",region:"Asia",continent:"Asia",population:"19M",area:"2.72M km²",language:"Kazakh/Russian",currency:"Kazakhstani Tenge (KZT)",climate:"Continental",gdp:"$221B",timezone:"UTC+5 to +6",landmark:"Charyn Canyon",funfact:"Kazakhstan is the world's largest landlocked country and the 9th largest country overall.",food:"Beshbarmak, Kazy",government:"Presidential Republic",independence:"1991",religion:"Islam",sport:"Football/Boxing"},
{name:"Malaysia",flag:"🇲🇾",capital:"Kuala Lumpur",region:"Asia",continent:"Asia",population:"33M",area:"330K km²",language:"Malay",currency:"Malaysian Ringgit (MYR)",climate:"Tropical",gdp:"$440B",timezone:"UTC+8",landmark:"Petronas Towers",funfact:"Malaysia is one of only 12 megadiverse countries, home to remarkable biodiversity.",food:"Nasi Lemak, Rendang",government:"Constitutional Monarchy",independence:"1957",religion:"Islam",sport:"Badminton"},
{name:"Myanmar",flag:"🇲🇲",capital:"Naypyidaw",region:"Asia",continent:"Asia",population:"54M",area:"676K km²",language:"Burmese",currency:"Myanmar Kyat (MMK)",climate:"Tropical",gdp:"$65B",timezone:"UTC+6:30",landmark:"Bagan Temples",funfact:"Myanmar's Bagan archaeological zone has over 2,200 ancient Buddhist temples.",food:"Mohinga, Laphet Thoke",government:"Military Junta",independence:"1948",religion:"Buddhism",sport:"Football/Chinlone"},
{name:"Nepal",flag:"🇳🇵",capital:"Kathmandu",region:"Asia",continent:"Asia",population:"30M",area:"147K km²",language:"Nepali",currency:"Nepalese Rupee (NPR)",climate:"Varied",gdp:"$40B",timezone:"UTC+5:45",landmark:"Mount Everest",funfact:"Nepal is home to 8 of the 10 highest mountains in the world, including Mount Everest.",food:"Dal Bhat, Momo",government:"Federal Democratic Republic",independence:"1768",religion:"Hinduism",sport:"Football/Cricket"},
{name:"North Korea",flag:"🇰🇵",capital:"Pyongyang",region:"Asia",continent:"Asia",population:"26M",area:"120K km²",language:"Korean",currency:"North Korean Won (KPW)",climate:"Continental",gdp:"$18B",timezone:"UTC+9",landmark:"Kumsusan Palace",funfact:"North Korea has its own calendar system (Juche) starting from 1912, the birth year of Kim Il-sung.",food:"Naengmyeon, Kimchi",government:"Single-party State",independence:"1948",religion:"N/A (State Atheism)",sport:"Football/Gymnastics"},
{name:"Pakistan",flag:"🇵🇰",capital:"Islamabad",region:"Asia",continent:"Asia",population:"230M",area:"881K km²",language:"Urdu/English",currency:"Pakistani Rupee (PKR)",climate:"Varied",gdp:"$374B",timezone:"UTC+5",landmark:"K2 Mountain",funfact:"Pakistan is home to K2, the world's second highest mountain and the most dangerous to climb.",food:"Biryani, Nihari",government:"Federal Parliamentary Republic",independence:"1947",religion:"Islam",sport:"Cricket"},
{name:"Philippines",flag:"🇵🇭",capital:"Manila",region:"Asia",continent:"Asia",population:"114M",area:"300K km²",language:"Filipino/English",currency:"Philippine Peso (PHP)",climate:"Tropical",gdp:"$440B",timezone:"UTC+8",landmark:"Chocolate Hills",funfact:"The Philippines is the only predominantly Christian country in Southeast Asia.",food:"Adobo, Sinigang",government:"Presidential Republic",independence:"1898",religion:"Christianity",sport:"Basketball/Boxing"},
{name:"Saudi Arabia",flag:"🇸🇦",capital:"Riyadh",region:"Asia",continent:"Asia",population:"36M",area:"2.15M km²",language:"Arabic",currency:"Saudi Riyal (SAR)",climate:"Desert",gdp:"$1.1T",timezone:"UTC+3",landmark:"Madinah Al-Munawarah",funfact:"Saudi Arabia is the world's largest oil exporter and the country has no permanent rivers.",food:"Kabsa, Mandi",government:"Absolute Monarchy",independence:"1932",religion:"Islam",sport:"Football"},
{name:"Singapore",flag:"🇸🇬",capital:"Singapore",region:"Asia",continent:"Asia",population:"5.9M",area:"733 km²",language:"English/Malay/Chinese/Tamil",currency:"Singapore Dollar (SGD)",climate:"Tropical",gdp:"$467B",timezone:"UTC+8",landmark:"Marina Bay Sands",funfact:"Singapore is one of only three surviving city-states in the world and has no natural resources.",food:"Chicken Rice, Laksa",government:"Parliamentary Republic",independence:"1965",religion:"Buddhism/Islam/Christianity",sport:"Football/Swimming"},
{name:"South Korea",flag:"🇰🇷",capital:"Seoul",region:"Asia",continent:"Asia",population:"52M",area:"100K km²",language:"Korean",currency:"South Korean Won (KRW)",climate:"Continental",gdp:"$1.7T",timezone:"UTC+9",landmark:"Gyeongbokgung Palace",funfact:"South Korea has the world's fastest average internet speeds and highest smartphone penetration.",food:"Kimchi, Bibimbap",government:"Presidential Republic",independence:"1948",religion:"Christianity/Buddhism",sport:"Taekwondo/Football"},
{name:"Sri Lanka",flag:"🇱🇰",capital:"Sri Jayawardenepura Kotte",region:"Asia",continent:"Asia",population:"22M",area:"65K km²",language:"Sinhala/Tamil",currency:"Sri Lankan Rupee (LKR)",climate:"Tropical",gdp:"$84B",timezone:"UTC+5:30",landmark:"Temple of the Tooth",funfact:"Sri Lanka is one of the world's top tea producers and exporter of the famous Ceylon tea.",food:"Rice & Curry, Hoppers",government:"Presidential Republic",independence:"1948",religion:"Buddhism",sport:"Cricket"},
{name:"Syria",flag:"🇸🇾",capital:"Damascus",region:"Asia",continent:"Asia",population:"21M",area:"185K km²",language:"Arabic",currency:"Syrian Pound (SYP)",climate:"Mediterranean/Desert",gdp:"$25B",timezone:"UTC+2",landmark:"Ancient City of Damascus",funfact:"Damascus is one of the oldest continuously inhabited cities in the world, over 11,000 years old.",food:"Kibbeh, Falafel",government:"Presidential Republic",independence:"1946",religion:"Islam",sport:"Football"},
{name:"Taiwan",flag:"🇹🇼",capital:"Taipei",region:"Asia",continent:"Asia",population:"23M",area:"36K km²",language:"Mandarin",currency:"New Taiwan Dollar (TWD)",climate:"Subtropical",gdp:"$790B",timezone:"UTC+8",landmark:"Sun Moon Lake",funfact:"Taiwan produces over 60% of the world's semiconductors and advanced microchips.",food:"Beef Noodle Soup, Bubble Tea",government:"Presidential Republic",independence:"N/A",religion:"Buddhism/Taoism",sport:"Baseball/Basketball"},
{name:"Thailand",flag:"🇹🇭",capital:"Bangkok",region:"Asia",continent:"Asia",population:"72M",area:"513K km²",language:"Thai",currency:"Thai Baht (THB)",climate:"Tropical",gdp:"$512B",timezone:"UTC+7",landmark:"Wat Pho Temple",funfact:"Thailand has never been colonised by a European power — its name literally means 'Land of the Free'.",food:"Pad Thai, Tom Yum",government:"Constitutional Monarchy",independence:"Ancient",religion:"Buddhism",sport:"Muay Thai/Football"},
{name:"Turkey",flag:"🇹🇷",capital:"Ankara",region:"Asia",continent:"Asia/Europe",population:"85M",area:"783K km²",language:"Turkish",currency:"Turkish Lira (TRY)",climate:"Varied",gdp:"$1.1T",timezone:"UTC+3",landmark:"Hagia Sophia",funfact:"Istanbul is the only city in the world that straddles two continents: Europe and Asia.",food:"Kebab, Baklava",government:"Presidential Republic",independence:"1923",religion:"Islam",sport:"Football/Wrestling"},
{name:"UAE",flag:"🇦🇪",capital:"Abu Dhabi",region:"Asia",continent:"Asia",population:"9.9M",area:"83.6K km²",language:"Arabic",currency:"UAE Dirham (AED)",climate:"Desert",gdp:"$507B",timezone:"UTC+4",landmark:"Burj Khalifa",funfact:"The UAE is home to the Burj Khalifa, the world's tallest building at 828 metres.",food:"Al Harees, Machboos",government:"Federal Monarchy",independence:"1971",religion:"Islam",sport:"Football/Cricket"},
{name:"Uzbekistan",flag:"🇺🇿",capital:"Tashkent",region:"Asia",continent:"Asia",population:"35M",area:"448K km²",language:"Uzbek",currency:"Uzbekistani Som (UZS)",climate:"Continental",gdp:"$80B",timezone:"UTC+5",landmark:"Samarkand Registan",funfact:"Samarkand was a key city on the ancient Silk Road connecting China and Europe.",food:"Plov, Samsa",government:"Presidential Republic",independence:"1991",religion:"Islam",sport:"Football/Boxing"},
{name:"Vietnam",flag:"🇻🇳",capital:"Hanoi",region:"Asia",continent:"Asia",population:"98M",area:"331K km²",language:"Vietnamese",currency:"Vietnamese Dong (VND)",climate:"Tropical",gdp:"$409B",timezone:"UTC+7",landmark:"Ha Long Bay",funfact:"Vietnam is the world's second largest exporter of coffee and cashew nuts.",food:"Pho, Bánh Mì",government:"Communist Party",independence:"1945",religion:"Buddhism",sport:"Football"},
{name:"Yemen",flag:"🇾🇪",capital:"Sanaa",region:"Asia",continent:"Asia",population:"33M",area:"527K km²",language:"Arabic",currency:"Yemeni Rial (YER)",climate:"Desert",gdp:"$21B",timezone:"UTC+3",landmark:"Old City of Sanaa",funfact:"Yemen's Socotra Island has unique alien-looking dragon blood trees found nowhere else on Earth.",food:"Saltah, Mandi",government:"Transitional",independence:"1918",religion:"Islam",sport:"Football"},
{name:"Palestine",flag:"🇵🇸",capital:"Ramallah (West Bank) / Gaza",region:"Asia",continent:"Asia",population:"5.4M",area:"6,220 km²",language:"Arabic",currency:"Israeli Shekel / Jordanian Dinar",climate:"Mediterranean/Semi-arid",gdp:"$18B",timezone:"UTC+2",landmark:"Al-Aqsa Mosque, Dome of the Rock",funfact:"Palestine is home to some of the world's oldest cities — Jericho is considered the oldest continuously inhabited city on Earth, over 10,000 years old.",food:"Musakhan, Maqluba",government:"Palestinian Authority",independence:"1988 (Declaration)",religion:"Islam / Christianity",sport:"Football"},
{name:"Albania",flag:"🇦🇱",capital:"Tirana",region:"Europe",continent:"Europe",population:"2.8M",area:"28.7K km²",language:"Albanian",currency:"Albanian Lek (ALL)",climate:"Mediterranean",gdp:"$22B",timezone:"UTC+1",landmark:"Butrint",funfact:"Albania's national symbol, the double-headed eagle, dates back to the 15th century.",food:"Tave Kosi, Byrek",government:"Parliamentary Republic",independence:"1912",religion:"Islam",sport:"Football"},
{name:"Austria",flag:"🇦🇹",capital:"Vienna",region:"Europe",continent:"Europe",population:"9M",area:"83.9K km²",language:"German",currency:"Euro (EUR)",climate:"Continental",gdp:"$471B",timezone:"UTC+1",landmark:"Schönbrunn Palace",funfact:"Vienna has been ranked the world's most liveable city multiple times by the Economist.",food:"Wiener Schnitzel, Sachertorte",government:"Federal Parliamentary Republic",independence:"1918",religion:"Christianity",sport:"Skiing/Football"},
{name:"Belgium",flag:"🇧🇪",capital:"Brussels",region:"Europe",continent:"Europe",population:"11.6M",area:"30.5K km²",language:"Dutch/French/German",currency:"Euro (EUR)",climate:"Oceanic",gdp:"$590B",timezone:"UTC+1",landmark:"Atomium",funfact:"Belgium produces over 220,000 tonnes of chocolate per year — more than any other country.",food:"Moules-frites, Waffles",government:"Federal Constitutional Monarchy",independence:"1830",religion:"Christianity",sport:"Football/Cycling"},
{name:"Bosnia",flag:"🇧🇦",capital:"Sarajevo",region:"Europe",continent:"Europe",population:"3.5M",area:"51.2K km²",language:"Bosnian/Serbian/Croatian",currency:"Bosnia-Herzegovina Mark (BAM)",climate:"Continental",gdp:"$24B",timezone:"UTC+1",landmark:"Stari Most Bridge",funfact:"Sarajevo was the site of the assassination that triggered World War I in 1914.",food:"Ćevapi, Burek",government:"Federal Democratic Republic",independence:"1992",religion:"Islam/Christianity",sport:"Football"},
{name:"Bulgaria",flag:"🇧🇬",capital:"Sofia",region:"Europe",continent:"Europe",population:"6.5M",area:"110K km²",language:"Bulgarian",currency:"Bulgarian Lev (BGN)",climate:"Continental",gdp:"$84B",timezone:"UTC+2",landmark:"Alexander Nevsky Cathedral",funfact:"Bulgaria invented the Cyrillic alphabet, now used by over 250 million people worldwide.",food:"Banitsa, Shopska Salata",government:"Parliamentary Republic",independence:"681 AD",religion:"Christianity",sport:"Football/Wrestling"},
{name:"Croatia",flag:"🇭🇷",capital:"Zagreb",region:"Europe",continent:"Europe",population:"3.9M",area:"56.6K km²",language:"Croatian",currency:"Euro (EUR)",climate:"Mediterranean/Continental",gdp:"$70B",timezone:"UTC+1",landmark:"Plitvice Lakes",funfact:"Croatia invented the necktie (cravat) in the 17th century, now worn worldwide.",food:"Peka, Pasticada",government:"Parliamentary Republic",independence:"1991",religion:"Christianity",sport:"Football/Tennis"},
{name:"Czech Republic",flag:"🇨🇿",capital:"Prague",region:"Europe",continent:"Europe",population:"10.9M",area:"78.9K km²",language:"Czech",currency:"Czech Koruna (CZK)",climate:"Continental",gdp:"$290B",timezone:"UTC+1",landmark:"Prague Castle",funfact:"Czech Republic has the highest beer consumption per capita in the world.",food:"Svíčková, Trdelník",government:"Parliamentary Republic",independence:"1993",religion:"Non-religious",sport:"Football/Ice Hockey"},
{name:"Denmark",flag:"🇩🇰",capital:"Copenhagen",region:"Europe",continent:"Europe",population:"5.9M",area:"43K km²",language:"Danish",currency:"Danish Krone (DKK)",climate:"Oceanic",gdp:"$400B",timezone:"UTC+1",landmark:"The Little Mermaid",funfact:"Denmark is consistently ranked among the world's happiest and least corrupt countries.",food:"Smørrebrød, Frikadeller",government:"Constitutional Monarchy",independence:"Ancient",religion:"Christianity",sport:"Football/Handball"},
{name:"Finland",flag:"🇫🇮",capital:"Helsinki",region:"Europe",continent:"Europe",population:"5.5M",area:"338K km²",language:"Finnish/Swedish",currency:"Euro (EUR)",climate:"Subarctic",gdp:"$300B",timezone:"UTC+2",landmark:"Northern Lights",funfact:"Finland has been ranked the world's happiest country for several consecutive years.",food:"Rye Bread, Kalakukko",government:"Parliamentary Republic",independence:"1917",religion:"Christianity",sport:"Ice Hockey/Football"},
{name:"France",flag:"🇫🇷",capital:"Paris",region:"Europe",continent:"Europe",population:"67M",area:"643K km²",language:"French",currency:"Euro (EUR)",climate:"Oceanic",gdp:"$2.9T",timezone:"UTC+1",landmark:"Eiffel Tower",funfact:"France is the most visited country in the world, attracting over 90 million tourists annually.",food:"Croissant, Coq au Vin",government:"Semi-presidential Republic",independence:"481 AD",religion:"Christianity",sport:"Football/Rugby"},
{name:"Germany",flag:"🇩🇪",capital:"Berlin",region:"Europe",continent:"Europe",population:"83M",area:"357K km²",language:"German",currency:"Euro (EUR)",climate:"Oceanic",gdp:"$4.1T",timezone:"UTC+1",landmark:"Brandenburg Gate",funfact:"Germany has over 1,500 different types of beer and around 1,300 breweries.",food:"Bratwurst, Sauerkraut",government:"Federal Parliamentary Republic",independence:"843 AD",religion:"Christianity",sport:"Football"},
{name:"Greece",flag:"🇬🇷",capital:"Athens",region:"Europe",continent:"Europe",population:"10.7M",area:"131K km²",language:"Greek",currency:"Euro (EUR)",climate:"Mediterranean",gdp:"$220B",timezone:"UTC+2",landmark:"Acropolis of Athens",funfact:"Greece is the birthplace of democracy, the Olympics, and Western philosophy.",food:"Moussaka, Souvlaki",government:"Parliamentary Republic",independence:"1821",religion:"Christianity",sport:"Football"},
{name:"Hungary",flag:"🇭🇺",capital:"Budapest",region:"Europe",continent:"Europe",population:"9.7M",area:"93K km²",language:"Hungarian",currency:"Hungarian Forint (HUF)",climate:"Continental",gdp:"$185B",timezone:"UTC+1",landmark:"Hungarian Parliament",funfact:"Hungarians invented the Rubik's Cube, the ballpoint pen, and the carburetor.",food:"Goulash, Langos",government:"Parliamentary Republic",independence:"895 AD",religion:"Christianity",sport:"Football/Water Polo"},
{name:"Iceland",flag:"🇮🇸",capital:"Reykjavik",region:"Europe",continent:"Europe",population:"372K",area:"103K km²",language:"Icelandic",currency:"Icelandic Krona (ISK)",climate:"Subarctic",gdp:"$28B",timezone:"UTC",landmark:"Northern Lights / Geysers",funfact:"Iceland has no army and is powered almost entirely by renewable geothermal and hydroelectric energy.",food:"Skyr, Hákarl",government:"Parliamentary Republic",independence:"1944",religion:"Christianity",sport:"Handball/Football"},
{name:"Ireland",flag:"🇮🇪",capital:"Dublin",region:"Europe",continent:"Europe",population:"5.1M",area:"70.3K km²",language:"Irish/English",currency:"Euro (EUR)",climate:"Oceanic",gdp:"$530B",timezone:"UTC",landmark:"Cliffs of Moher",funfact:"Ireland is the only country in the world with a musical instrument (the harp) as its national symbol.",food:"Irish Stew, Soda Bread",government:"Parliamentary Republic",independence:"1922",religion:"Christianity",sport:"GAA/Football"},
{name:"Italy",flag:"🇮🇹",capital:"Rome",region:"Europe",continent:"Europe",population:"59M",area:"301K km²",language:"Italian",currency:"Euro (EUR)",climate:"Mediterranean",gdp:"$2.1T",timezone:"UTC+1",landmark:"Colosseum",funfact:"Italy has more UNESCO World Heritage Sites than any other country in the world.",food:"Pizza, Pasta",government:"Parliamentary Republic",independence:"1861",religion:"Christianity",sport:"Football"},
{name:"Netherlands",flag:"🇳🇱",capital:"Amsterdam",region:"Europe",continent:"Europe",population:"17.9M",area:"41.5K km²",language:"Dutch",currency:"Euro (EUR)",climate:"Oceanic",gdp:"$1.1T",timezone:"UTC+1",landmark:"Anne Frank House",funfact:"The Netherlands is the world's second largest exporter of food and agricultural products after the US.",food:"Stamppot, Stroopwafel",government:"Constitutional Monarchy",independence:"1581",religion:"Christianity",sport:"Football/Cycling"},
{name:"Norway",flag:"🇳🇴",capital:"Oslo",region:"Europe",continent:"Europe",population:"5.4M",area:"385K km²",language:"Norwegian",currency:"Norwegian Krone (NOK)",climate:"Continental",gdp:"$546B",timezone:"UTC+1",landmark:"Norwegian Fjords",funfact:"Norway has the world's largest sovereign wealth fund, worth over $1.4 trillion.",food:"Salmon, Lefse",government:"Constitutional Monarchy",independence:"1905",religion:"Christianity",sport:"Winter Sports/Football"},
{name:"Poland",flag:"🇵🇱",capital:"Warsaw",region:"Europe",continent:"Europe",population:"37.7M",area:"312K km²",language:"Polish",currency:"Polish Zloty (PLN)",climate:"Continental",gdp:"$700B",timezone:"UTC+1",landmark:"Wawel Castle",funfact:"Poland is the birthplace of Copernicus, Chopin, Marie Curie, and Pope John Paul II.",food:"Pierogi, Bigos",government:"Parliamentary Republic",independence:"966 AD",religion:"Christianity",sport:"Football"},
{name:"Portugal",flag:"🇵🇹",capital:"Lisbon",region:"Europe",continent:"Europe",population:"10.3M",area:"92.2K km²",language:"Portuguese",currency:"Euro (EUR)",climate:"Mediterranean",gdp:"$254B",timezone:"UTC",landmark:"Belem Tower",funfact:"Portugal is the oldest country in Europe with unchanged borders, dating back to 1139.",food:"Bacalhau, Pastel de Nata",government:"Semi-presidential Republic",independence:"1139",religion:"Christianity",sport:"Football"},
{name:"Romania",flag:"🇷🇴",capital:"Bucharest",region:"Europe",continent:"Europe",population:"19M",area:"238K km²",language:"Romanian",currency:"Romanian Leu (RON)",climate:"Continental",gdp:"$285B",timezone:"UTC+2",landmark:"Bran Castle (Dracula's Castle)",funfact:"Romania is home to Bran Castle, inspiration for Bram Stoker's Dracula.",food:"Sarmale, Mici",government:"Semi-presidential Republic",independence:"1881",religion:"Christianity",sport:"Football/Gymnastics"},
{name:"Russia",flag:"🇷🇺",capital:"Moscow",region:"Europe",continent:"Europe/Asia",population:"144M",area:"17.1M km²",language:"Russian",currency:"Russian Ruble (RUB)",climate:"Continental",gdp:"$2.2T",timezone:"UTC+3 to +12",landmark:"Lake Baikal",funfact:"Russia spans 11 time zones — the most of any country — and is the world's largest country by area.",food:"Borscht, Pelmeni",government:"Presidential Federation",independence:"862 AD",religion:"Christianity",sport:"Football/Ice Hockey"},
{name:"Serbia",flag:"🇷🇸",capital:"Belgrade",region:"Europe",continent:"Europe",population:"6.8M",area:"77.5K km²",language:"Serbian",currency:"Serbian Dinar (RSD)",climate:"Continental",gdp:"$65B",timezone:"UTC+1",landmark:"Belgrade Fortress",funfact:"Serbia is the birthplace of Nikola Tesla, inventor of alternating current electricity.",food:"Ćevapi, Ajvar",government:"Parliamentary Republic",independence:"2006",religion:"Christianity",sport:"Football/Tennis"},
{name:"Spain",flag:"🇪🇸",capital:"Madrid",region:"Europe",continent:"Europe",population:"47M",area:"505K km²",language:"Spanish",currency:"Euro (EUR)",climate:"Mediterranean",gdp:"$1.6T",timezone:"UTC+1",landmark:"Sagrada Família",funfact:"Spain is the second largest country in the European Union by area.",food:"Paella, Tapas",government:"Constitutional Monarchy",independence:"1469",religion:"Christianity",sport:"Football"},
{name:"Sweden",flag:"🇸🇪",capital:"Stockholm",region:"Europe",continent:"Europe",population:"10.4M",area:"450K km²",language:"Swedish",currency:"Swedish Krona (SEK)",climate:"Continental",gdp:"$600B",timezone:"UTC+1",landmark:"Northern Lights",funfact:"Sweden has one of the world's highest coffee consumption rates per capita — around 3.2 cups a day.",food:"Köttbullar (Meatballs), Gravlax",government:"Constitutional Monarchy",independence:"1523",religion:"Christianity",sport:"Football/Ice Hockey"},
{name:"Switzerland",flag:"🇨🇭",capital:"Bern",region:"Europe",continent:"Europe",population:"8.7M",area:"41.3K km²",language:"German/French/Italian/Romansh",currency:"Swiss Franc (CHF)",climate:"Continental",gdp:"$800B",timezone:"UTC+1",landmark:"The Matterhorn",funfact:"Switzerland has been neutral in every war since 1815 and has not fought in a war in over 200 years.",food:"Fondue, Rösti",government:"Federal Directorial Republic",independence:"1291",religion:"Christianity",sport:"Skiing/Football"},
{name:"Ukraine",flag:"🇺🇦",capital:"Kyiv",region:"Europe",continent:"Europe",population:"41M",area:"603K km²",language:"Ukrainian",currency:"Ukrainian Hryvnia (UAH)",climate:"Continental",gdp:"$160B",timezone:"UTC+2",landmark:"Saint Sophia Cathedral",funfact:"Ukraine is the largest country entirely within Europe and is the biggest producer of sunflower oil.",food:"Borscht, Varenyky",government:"Presidential Republic",independence:"1991",religion:"Christianity",sport:"Football"},
{name:"United Kingdom",flag:"🇬🇧",capital:"London",region:"Europe",continent:"Europe",population:"67M",area:"243K km²",language:"English",currency:"British Pound (GBP)",climate:"Oceanic",gdp:"$3.1T",timezone:"UTC",landmark:"Big Ben",funfact:"The UK was the first country to industrialise and its Empire once covered a quarter of the world's land.",food:"Fish & Chips, Full English",government:"Constitutional Monarchy",independence:"927 AD",religion:"Christianity",sport:"Football/Cricket"},
{name:"Australia",flag:"🇦🇺",capital:"Canberra",region:"Oceania",continent:"Oceania",population:"26M",area:"7.69M km²",language:"English",currency:"Australian Dollar (AUD)",climate:"Arid/Semiarid",gdp:"$1.7T",timezone:"UTC+10",landmark:"Great Barrier Reef",funfact:"Australia is the only country that occupies an entire continent and has more kangaroos than people.",food:"Meat Pie, Vegemite",government:"Federal Parliamentary Democracy",independence:"1901",religion:"Christianity",sport:"Cricket/Rugby"},
{name:"Fiji",flag:"🇫🇯",capital:"Suva",region:"Oceania",continent:"Oceania",population:"900K",area:"18.3K km²",language:"English/Fijian/Hindi",currency:"Fijian Dollar (FJD)",climate:"Tropical",gdp:"$5B",timezone:"UTC+12",landmark:"Yasawa Islands",funfact:"Fiji is one of the most ethnically diverse Pacific island nations, with significant Indian heritage.",food:"Kokoda, Lovo",government:"Parliamentary Republic",independence:"1970",religion:"Christianity",sport:"Rugby Sevens"},
{name:"New Zealand",flag:"🇳🇿",capital:"Wellington",region:"Oceania",continent:"Oceania",population:"5.1M",area:"268K km²",language:"English/Māori",currency:"New Zealand Dollar (NZD)",climate:"Oceanic",gdp:"$248B",timezone:"UTC+12",landmark:"Milford Sound",funfact:"New Zealand was the first country in the world to grant women the right to vote in 1893.",food:"Hangi, Pavlova",government:"Parliamentary Democracy",independence:"1907",religion:"Christianity",sport:"Rugby"},
{name:"Papua New Guinea",flag:"🇵🇬",capital:"Port Moresby",region:"Oceania",continent:"Oceania",population:"10M",area:"462K km²",language:"English/Tok Pisin",currency:"Papua New Guinean Kina (PGK)",climate:"Tropical",gdp:"$30B",timezone:"UTC+10",landmark:"Kokoda Track",funfact:"Papua New Guinea has one of the world's greatest levels of linguistic diversity, with over 850 languages.",food:"Mumu, Saksak",government:"Parliamentary Democracy",independence:"1975",religion:"Christianity",sport:"Rugby"},
{name:"Samoa",flag:"🇼🇸",capital:"Apia",region:"Oceania",continent:"Oceania",population:"220K",area:"2.8K km²",language:"Samoan/English",currency:"Samoan Tālā (WST)",climate:"Tropical",gdp:"$0.9B",timezone:"UTC+13",landmark:"To Sua Ocean Trench",funfact:"Samoa was the first Pacific island nation to gain independence in 1962.",food:"Palusami, Oka",government:"Parliamentary Republic",independence:"1962",religion:"Christianity",sport:"Rugby"},
{name:"Dominica",flag:"🇩🇲",capital:"Roseau",region:"Americas",continent:"North America",population:"72K",area:"751 km²",language:"English/Creole",currency:"East Caribbean Dollar (XCD)",climate:"Tropical",gdp:"$0.6B",timezone:"UTC-4",landmark:"Boiling Lake",funfact:"Dominica is called the Nature Isle of the Caribbean and has the world's second largest boiling lake, a volcanic crater lake.",food:"Mountain Chicken, Callaloo Soup",government:"Parliamentary Republic",independence:"1978",religion:"Christianity",sport:"Cricket"},
{name:"Guyana",flag:"🇬🇾",capital:"Georgetown",region:"Americas",continent:"South America",population:"790K",area:"214K km²",language:"English/Creole",currency:"Guyanese Dollar (GYD)",climate:"Tropical",gdp:"$14B",timezone:"UTC-4",landmark:"Kaieteur Falls",funfact:"Kaieteur Falls in Guyana is the world's most powerful waterfall by volume of water flow — five times higher than Niagara.",food:"Pepperpot, Cook-up Rice",government:"Presidential Republic",independence:"1966",religion:"Christianity/Hinduism",sport:"Cricket"},
{name:"Republic of Congo",flag:"🇨🇬",capital:"Brazzaville",region:"Africa",continent:"Africa",population:"5.8M",area:"342K km²",language:"French/Lingala",currency:"Central African CFA Franc",climate:"Tropical",gdp:"$14B",timezone:"UTC+1",landmark:"Congo River",funfact:"Brazzaville and Kinshasa (DR Congo) are the world's closest capital cities, separated only by the Congo River.",food:"Moambe, Saka-Saka",government:"Presidential Republic",independence:"1960",religion:"Christianity",sport:"Football"},
{name:"Saint Vincent and the Grenadines",flag:"🇻🇨",capital:"Kingstown",region:"Americas",continent:"North America",population:"110K",area:"389 km²",language:"English/Creole",currency:"East Caribbean Dollar (XCD)",climate:"Tropical",gdp:"$0.9B",timezone:"UTC-4",landmark:"La Soufrière Volcano",funfact:"Saint Vincent and the Grenadines is considered the birthplace of the arrowroot plant, used globally as a food thickener.",food:"Roasted Breadfruit and Jackfish, Callaloo",government:"Parliamentary Democracy",independence:"1979",religion:"Christianity",sport:"Cricket"},
{name:"Seychelles",flag:"🇸🇨",capital:"Victoria",region:"Africa",continent:"Africa",population:"98K",area:"459 km²",language:"Seychellois Creole/English/French",currency:"Seychellois Rupee (SCR)",climate:"Tropical",gdp:"$2B",timezone:"UTC+4",landmark:"Vallée de Mai Nature Reserve",funfact:"Seychelles is home to the coco de mer, which produces the largest seed in the plant kingdom, weighing up to 25 kg.",food:"Grilled Red Snapper, Curry",government:"Presidential Republic",independence:"1976",religion:"Christianity",sport:"Football"},
{name:"Suriname",flag:"🇸🇷",capital:"Paramaribo",region:"Americas",continent:"South America",population:"620K",area:"163K km²",language:"Dutch/Sranan Tongo",currency:"Surinamese Dollar (SRD)",climate:"Tropical",gdp:"$3.6B",timezone:"UTC-3",landmark:"Central Suriname Nature Reserve",funfact:"Suriname is the smallest sovereign state in South America and the only Dutch-speaking country on the continent.",food:"Pom, Roti",government:"Presidential Republic",independence:"1975",religion:"Hinduism/Christianity/Islam",sport:"Football"},
{name:"Tonga",flag:"🇹🇴",capital:"Nukuʻalofa",region:"Oceania",continent:"Oceania",population:"100K",area:"747 km²",language:"Tongan/English",currency:"Tongan Paʻanga (TOP)",climate:"Tropical",gdp:"$0.5B",timezone:"UTC+13",landmark:"Haʻamonga ʻa Maui Trilithon",funfact:"Tonga is the only Pacific island nation that was never colonised by a foreign power.",food:"Lu Pulu, Ota Ika",government:"Constitutional Monarchy",independence:"Ancient",religion:"Christianity",sport:"Rugby"},
{name:"Burundi",flag:"🇧🇮",capital:"Gitega",region:"Africa",continent:"Africa",population:"12M",area:"27.8K km²",language:"Kirundi/French",currency:"Burundian Franc (BIF)",climate:"Tropical",gdp:"$3.1B",timezone:"UTC+2",landmark:"Lake Tanganyika",funfact:"Burundi is one of the few countries in the world that has a drum ensemble listed as a UNESCO cultural heritage.",food:"Boko Boko, Ugali",government:"Presidential Republic",independence:"1962",religion:"Christianity",sport:"Football"},
{name:"Cape Verde",flag:"🇨🇻",capital:"Praia",region:"Africa",continent:"Africa",population:"560K",area:"4K km²",language:"Portuguese/Creole",currency:"Cape Verdean Escudo (CVE)",climate:"Semi-arid",gdp:"$2.1B",timezone:"UTC-1",landmark:"Pico do Fogo Volcano",funfact:"Cape Verde is an island nation that was completely uninhabited when Portuguese explorers arrived in 1456.",food:"Cachupa, Caldo de Peixe",government:"Parliamentary Republic",independence:"1975",religion:"Christianity",sport:"Football"},
{name:"Central African Republic",flag:"🇨🇫",capital:"Bangui",region:"Africa",continent:"Africa",population:"5.5M",area:"622K km²",language:"Sango/French",currency:"Central African CFA Franc",climate:"Tropical",gdp:"$2.6B",timezone:"UTC+1",landmark:"Dzanga-Sangha Reserve",funfact:"CAR is home to the densest population of forest elephants and lowland gorillas in Central Africa.",food:"Gozo, Kanda",government:"Presidential Republic",independence:"1960",religion:"Christianity",sport:"Football"},
{name:"Chad",flag:"🇹🇩",capital:"N'Djamena",region:"Africa",continent:"Africa",population:"17M",area:"1.28M km²",language:"Arabic/French",currency:"Central African CFA Franc",climate:"Desert/Semi-arid",gdp:"$12B",timezone:"UTC+1",landmark:"Zakouma National Park",funfact:"Chad contains Lake Chad, which has shrunk by 90% since the 1960s due to climate change.",food:"Daraba, Millet Porridge",government:"Presidential Republic",independence:"1960",religion:"Islam",sport:"Football"},
{name:"Comoros",flag:"🇰🇲",capital:"Moroni",region:"Africa",continent:"Africa",population:"870K",area:"1.8K km²",language:"Comorian/Arabic/French",currency:"Comorian Franc (KMF)",climate:"Tropical",gdp:"$1.3B",timezone:"UTC+3",landmark:"Mount Karthala",funfact:"Comoros is the world's largest producer of ylang-ylang, used in luxury perfumes.",food:"Langouste à la Vanille, Mkatra",government:"Presidential Republic",independence:"1975",religion:"Islam",sport:"Football"},
{name:"Djibouti",flag:"🇩🇯",capital:"Djibouti City",region:"Africa",continent:"Africa",population:"1M",area:"23.2K km²",language:"Arabic/French",currency:"Djiboutian Franc (DJF)",climate:"Desert",gdp:"$4B",timezone:"UTC+3",landmark:"Lake Assal",funfact:"Lake Assal in Djibouti is the lowest point in Africa at 155 metres below sea level.",food:"Skoudehkaris, Lahoh",government:"Presidential Republic",independence:"1977",religion:"Islam",sport:"Football"},
{name:"Equatorial Guinea",flag:"🇬🇶",capital:"Malabo",region:"Africa",continent:"Africa",population:"1.5M",area:"28K km²",language:"Spanish/French/Portuguese",currency:"Central African CFA Franc",climate:"Tropical",gdp:"$12B",timezone:"UTC+1",landmark:"Monte Alen National Park",funfact:"Equatorial Guinea is the only Spanish-speaking country in Africa.",food:"Succotash, Pepper Soup",government:"Presidential Republic",independence:"1968",religion:"Christianity",sport:"Football"},
{name:"Eritrea",flag:"🇪🇷",capital:"Asmara",region:"Africa",continent:"Africa",population:"3.5M",area:"117K km²",language:"Tigrinya/Arabic",currency:"Eritrean Nakfa (ERN)",climate:"Desert/Semi-arid",gdp:"$2.6B",timezone:"UTC+3",landmark:"Dahlak Archipelago",funfact:"Asmara, Eritrea's capital, is known as 'Little Rome' for its remarkably preserved Italian colonial architecture.",food:"Injera, Zigni",government:"Single-party State",independence:"1993",religion:"Christianity/Islam",sport:"Cycling/Football"},
{name:"Eswatini",flag:"🇸🇿",capital:"Mbabane",region:"Africa",continent:"Africa",population:"1.2M",area:"17.4K km²",language:"Swati/English",currency:"Swazi Lilangeni (SZL)",climate:"Varied",gdp:"$4.7B",timezone:"UTC+2",landmark:"Hlane Royal National Park",funfact:"Eswatini (formerly Swaziland) is one of the last absolute monarchies in the world.",food:"Sishwala, Emasi",government:"Absolute Monarchy",independence:"1968",religion:"Christianity",sport:"Football"},
{name:"Gabon",flag:"🇬🇦",capital:"Libreville",region:"Africa",continent:"Africa",population:"2.3M",area:"267K km²",language:"French",currency:"Central African CFA Franc",climate:"Tropical",gdp:"$20B",timezone:"UTC+1",landmark:"Lopé National Park",funfact:"Over 85% of Gabon is covered by rainforest, making it one of the most forested countries on Earth.",food:"Nyembwe Chicken, Fufu",government:"Presidential Republic",independence:"1960",religion:"Christianity",sport:"Football"},
{name:"Gambia",flag:"🇬🇲",capital:"Banjul",region:"Africa",continent:"Africa",population:"2.6M",area:"11.3K km²",language:"English",currency:"Gambian Dalasi (GMD)",climate:"Tropical",gdp:"$2.1B",timezone:"UTC",landmark:"Kachikally Crocodile Pool",funfact:"Gambia is the smallest country on mainland Africa and is almost entirely surrounded by Senegal.",food:"Domoda, Benachin",government:"Presidential Republic",independence:"1965",religion:"Islam",sport:"Football/Wrestling"},
{name:"Guinea",flag:"🇬🇳",capital:"Conakry",region:"Africa",continent:"Africa",population:"13M",area:"245K km²",language:"French",currency:"Guinean Franc (GNF)",climate:"Tropical",gdp:"$20B",timezone:"UTC",landmark:"Fouta Djallon Highlands",funfact:"Guinea contains nearly half of the world's bauxite reserves, the ore used to make aluminium.",food:"Poulet Yassa, Fouti",government:"Military Junta",independence:"1958",religion:"Islam",sport:"Football"},
{name:"Guinea-Bissau",flag:"🇬🇼",capital:"Bissau",region:"Africa",continent:"Africa",population:"2M",area:"36.1K km²",language:"Portuguese/Creole",currency:"West African CFA Franc",climate:"Tropical",gdp:"$1.6B",timezone:"UTC",landmark:"Bijagós Archipelago",funfact:"Guinea-Bissau's Bijagós Archipelago is one of the few places in the world where saltwater hippos live.",food:"Caldo de Mancarra, Jollof Rice",government:"Presidential Republic",independence:"1974",religion:"Islam",sport:"Football"},
{name:"Lesotho",flag:"🇱🇸",capital:"Maseru",region:"Africa",continent:"Africa",population:"2.2M",area:"30.4K km²",language:"Sesotho/English",currency:"Lesotho Loti (LSL)",climate:"Semi-arid",gdp:"$2.8B",timezone:"UTC+2",landmark:"Maletsunyane Falls",funfact:"Lesotho is one of only three countries in the world that is completely surrounded by another country (South Africa).",food:"Papa, Moroho",government:"Constitutional Monarchy",independence:"1966",religion:"Christianity",sport:"Football"},
{name:"Liberia",flag:"🇱🇷",capital:"Monrovia",region:"Africa",continent:"Africa",population:"5.3M",area:"111K km²",language:"English",currency:"Liberian Dollar (LRD)",climate:"Tropical",gdp:"$4.1B",timezone:"UTC",landmark:"Sapo National Park",funfact:"Liberia was founded in 1847 by freed American slaves and is one of Africa's oldest republics.",food:"Jollof Rice, Palm Butter Soup",government:"Presidential Republic",independence:"1847",religion:"Christianity",sport:"Football"},
{name:"Malawi",flag:"🇲🇼",capital:"Lilongwe",region:"Africa",continent:"Africa",population:"19M",area:"118K km²",language:"Chichewa/English",currency:"Malawian Kwacha (MWK)",climate:"Tropical",gdp:"$12B",timezone:"UTC+2",landmark:"Lake Malawi",funfact:"Lake Malawi contains more species of fish than any other lake in the world — over 1,000 species.",food:"Nsima, Chambo",government:"Presidential Republic",independence:"1964",religion:"Christianity",sport:"Football"},
{name:"Mali",flag:"🇲🇱",capital:"Bamako",region:"Africa",continent:"Africa",population:"22M",area:"1.24M km²",language:"French/Bambara",currency:"West African CFA Franc",climate:"Desert/Semi-arid",gdp:"$19B",timezone:"UTC",landmark:"Djenné Great Mosque",funfact:"The Great Mosque of Djenné in Mali is the world's largest mud-brick structure, rebuilt every year.",food:"Tô, Tigadèguèna",government:"Military Junta",independence:"1960",religion:"Islam",sport:"Football"},
{name:"Mauritania",flag:"🇲🇷",capital:"Nouakchott",region:"Africa",continent:"Africa",population:"4.6M",area:"1.03M km²",language:"Arabic/French",currency:"Mauritanian Ouguiya (MRU)",climate:"Desert",gdp:"$9.8B",timezone:"UTC",landmark:"Banc d'Arguin National Park",funfact:"Mauritania was the last country in the world to officially abolish slavery, in 1981.",food:"Thieboudienne, Mechoui",government:"Presidential Republic",independence:"1960",religion:"Islam",sport:"Football"},
{name:"Mauritius",flag:"🇲🇺",capital:"Port Louis",region:"Africa",continent:"Africa",population:"1.3M",area:"2K km²",language:"English/French/Creole",currency:"Mauritian Rupee (MUR)",climate:"Tropical",gdp:"$14B",timezone:"UTC+4",landmark:"Le Morne Brabant",funfact:"Mauritius was the only home of the dodo bird, which became extinct in the 17th century.",food:"Dholl Puri, Biryani",government:"Parliamentary Republic",independence:"1968",religion:"Hinduism/Christianity/Islam",sport:"Football"},
{name:"Namibia",flag:"🇳🇦",capital:"Windhoek",region:"Africa",continent:"Africa",population:"2.6M",area:"824K km²",language:"English",currency:"Namibian Dollar (NAD)",climate:"Desert/Semi-arid",gdp:"$12B",timezone:"UTC+2",landmark:"Sossusvlei Dunes",funfact:"The Namib Desert in Namibia is the world's oldest desert, estimated to be 55–80 million years old.",food:"Potjiekos, Biltong",government:"Presidential Republic",independence:"1990",religion:"Christianity",sport:"Football"},
{name:"Niger",flag:"🇳🇪",capital:"Niamey",region:"Africa",continent:"Africa",population:"25M",area:"1.27M km²",language:"French/Hausa",currency:"West African CFA Franc",climate:"Desert",gdp:"$14B",timezone:"UTC+1",landmark:"Air and Ténéré Reserve",funfact:"Niger is home to the largest protected area in Africa — the Aïr and Ténéré Natural Reserves.",food:"Tuwo, Dambou",government:"Military Junta",independence:"1960",religion:"Islam",sport:"Football"},
{name:"São Tomé and Príncipe",flag:"🇸🇹",capital:"São Tomé",region:"Africa",continent:"Africa",population:"220K",area:"964 km²",language:"Portuguese",currency:"São Tomé Dobra (STN)",climate:"Tropical",gdp:"$0.5B",timezone:"UTC",landmark:"Pico Cão Grande",funfact:"São Tomé and Príncipe was uninhabited when Portuguese explorers arrived in 1470 and became one of Africa's first plantation economies.",food:"Calulu, Pirão",government:"Semi-presidential Republic",independence:"1975",religion:"Christianity",sport:"Football"},
{name:"Sierra Leone",flag:"🇸🇱",capital:"Freetown",region:"Africa",continent:"Africa",population:"8.2M",area:"71.7K km²",language:"English/Krio",currency:"Sierra Leonean Leone (SLL)",climate:"Tropical",gdp:"$4.1B",timezone:"UTC",landmark:"Bunce Island",funfact:"Sierra Leone's capital Freetown was founded in 1787 as a home for freed slaves.",food:"Cassava Leaf Stew, Groundnut Soup",government:"Presidential Republic",independence:"1961",religion:"Islam/Christianity",sport:"Football"},
{name:"Somalia",flag:"🇸🇴",capital:"Mogadishu",region:"Africa",continent:"Africa",population:"17M",area:"637K km²",language:"Somali/Arabic",currency:"Somali Shilling (SOS)",climate:"Desert",gdp:"$8B",timezone:"UTC+3",landmark:"Laas Geel Cave Paintings",funfact:"Somalia has the longest coastline of any country in mainland Africa, stretching 3,333 km.",food:"Bariis Iskukaris, Sambusa",government:"Federal Republic",independence:"1960",religion:"Islam",sport:"Football"},
{name:"South Sudan",flag:"🇸🇸",capital:"Juba",region:"Africa",continent:"Africa",population:"11M",area:"644K km²",language:"English/Arabic",currency:"South Sudanese Pound (SSP)",climate:"Tropical",gdp:"$4.6B",timezone:"UTC+3",landmark:"Boma National Park",funfact:"South Sudan is the world's newest country, having gained independence from Sudan in 2011.",food:"Kisra, Ful Medames",government:"Presidential Republic",independence:"2011",religion:"Christianity/Traditional",sport:"Football"},
{name:"Togo",flag:"🇹🇬",capital:"Lomé",region:"Africa",continent:"Africa",population:"8.5M",area:"56.8K km²",language:"French/Ewe",currency:"West African CFA Franc",climate:"Tropical",gdp:"$8.4B",timezone:"UTC",landmark:"Koutammakou Landscape",funfact:"Lomé, Togo's capital, is the only capital city in West Africa that borders the Atlantic Ocean.",food:"Fufu, Akpan",government:"Presidential Republic",independence:"1960",religion:"Christianity/Traditional/Islam",sport:"Football"},
{name:"Zambia",flag:"🇿🇲",capital:"Lusaka",region:"Africa",continent:"Africa",population:"19M",area:"752K km²",language:"English/Bemba",currency:"Zambian Kwacha (ZMW)",climate:"Tropical",gdp:"$28B",timezone:"UTC+2",landmark:"Victoria Falls",funfact:"Zambia has over 19 national parks covering 30% of the country's total land area.",food:"Nshima, Ifisashi",government:"Presidential Republic",independence:"1964",religion:"Christianity",sport:"Football"},
{name:"Armenia",flag:"🇦🇲",capital:"Yerevan",region:"Asia",continent:"Asia",population:"3M",area:"29.7K km²",language:"Armenian",currency:"Armenian Dram (AMD)",climate:"Continental",gdp:"$24B",timezone:"UTC+4",landmark:"Mount Ararat",funfact:"Armenia was the first country in the world to adopt Christianity as its state religion, in 301 AD.",food:"Dolma, Khorovats",government:"Parliamentary Republic",independence:"1991",religion:"Christianity",sport:"Chess/Football"},
{name:"Azerbaijan",flag:"🇦🇿",capital:"Baku",region:"Asia",continent:"Asia",population:"10M",area:"86.6K km²",language:"Azerbaijani",currency:"Azerbaijani Manat (AZN)",climate:"Semi-arid",gdp:"$78B",timezone:"UTC+4",landmark:"Flame Towers",funfact:"Azerbaijan is known as the Land of Fire — it has been burning natural gas fields for thousands of years.",food:"Plov, Dolma",government:"Presidential Republic",independence:"1991",religion:"Islam",sport:"Football/Wrestling"},
{name:"Bahrain",flag:"🇧🇭",capital:"Manama",region:"Asia",continent:"Asia",population:"1.5M",area:"778 km²",language:"Arabic",currency:"Bahraini Dinar (BHD)",climate:"Desert",gdp:"$44B",timezone:"UTC+3",landmark:"Bahrain Fort",funfact:"Bahrain was the first Gulf state to discover oil, in 1932, and the first to have its oil resources run out.",food:"Machboos, Muhammar",government:"Constitutional Monarchy",independence:"1971",religion:"Islam",sport:"Football"},
{name:"Bhutan",flag:"🇧🇹",capital:"Thimphu",region:"Asia",continent:"Asia",population:"780K",area:"38.4K km²",language:"Dzongkha",currency:"Bhutanese Ngultrum (BTN)",climate:"Varied",gdp:"$2.9B",timezone:"UTC+6",landmark:"Tiger's Nest Monastery",funfact:"Bhutan measures national success by Gross National Happiness instead of GDP.",food:"Ema Datshi, Phaksha Paa",government:"Constitutional Monarchy",independence:"1907",religion:"Buddhism",sport:"Archery"},
{name:"Brunei",flag:"🇧🇳",capital:"Bandar Seri Begawan",region:"Asia",continent:"Asia",population:"440K",area:"5.77K km²",language:"Malay/English",currency:"Brunei Dollar (BND)",climate:"Tropical",gdp:"$14B",timezone:"UTC+8",landmark:"Omar Ali Saifuddien Mosque",funfact:"Brunei's sultan is one of the wealthiest people in the world, with a palace containing 1,788 rooms.",food:"Ambuyat, Nasi Katok",government:"Absolute Monarchy",independence:"1984",religion:"Islam",sport:"Football"},
{name:"Cyprus",flag:"🇨🇾",capital:"Nicosia",region:"Asia",continent:"Asia/Europe",population:"1.2M",area:"9.25K km²",language:"Greek/Turkish",currency:"Euro (EUR)",climate:"Mediterranean",gdp:"$27B",timezone:"UTC+2",landmark:"Aphrodite's Rock",funfact:"Cyprus is the birthplace of Aphrodite, the Greek goddess of love, according to ancient mythology.",food:"Halloumi, Souvlaki",government:"Presidential Republic",independence:"1960",religion:"Christianity",sport:"Football"},
{name:"Georgia",flag:"🇬🇪",capital:"Tbilisi",region:"Asia",continent:"Asia/Europe",population:"4M",area:"69.7K km²",language:"Georgian",currency:"Georgian Lari (GEL)",climate:"Varied",gdp:"$28B",timezone:"UTC+4",landmark:"Vardzia Cave City",funfact:"Georgia has one of the oldest winemaking traditions in the world — wine has been made here for 8,000 years.",food:"Khinkali, Khachapuri",government:"Parliamentary Republic",independence:"1991",religion:"Christianity",sport:"Rugby/Football/Wrestling"},
{name:"Kuwait",flag:"🇰🇼",capital:"Kuwait City",region:"Asia",continent:"Asia",population:"4.4M",area:"17.8K km²",language:"Arabic",currency:"Kuwaiti Dinar (KWD)",climate:"Desert",gdp:"$134B",timezone:"UTC+3",landmark:"Kuwait Towers",funfact:"Kuwait has the world's most valuable currency — 1 Kuwaiti Dinar is worth about $3.25 USD.",food:"Machboos, Gabout",government:"Constitutional Monarchy",independence:"1961",religion:"Islam",sport:"Football"},
{name:"Kyrgyzstan",flag:"🇰🇬",capital:"Bishkek",region:"Asia",continent:"Asia",population:"6.8M",area:"199K km²",language:"Kyrgyz/Russian",currency:"Kyrgyzstani Som (KGS)",climate:"Continental",gdp:"$11B",timezone:"UTC+6",landmark:"Lake Issyk-Kul",funfact:"Lake Issyk-Kul in Kyrgyzstan is one of the world's largest alpine lakes and never freezes despite mountain location.",food:"Beshbarmak, Laghman",government:"Presidential Republic",independence:"1991",religion:"Islam",sport:"Football/Nomadic Games"},
{name:"Laos",flag:"🇱🇦",capital:"Vientiane",region:"Asia",continent:"Asia",population:"7.4M",area:"237K km²",language:"Lao",currency:"Lao Kip (LAK)",climate:"Tropical",gdp:"$15B",timezone:"UTC+7",landmark:"Plain of Jars",funfact:"Laos is the most bombed country per capita in history — over 2 million tonnes of bombs were dropped during the Vietnam War.",food:"Laap, Tam Mak Hoong",government:"Communist Party",independence:"1953",religion:"Buddhism",sport:"Football/Sepak Takraw"},
{name:"Lebanon",flag:"🇱🇧",capital:"Beirut",region:"Asia",continent:"Asia",population:"6.8M",area:"10.5K km²",language:"Arabic/French",currency:"Lebanese Pound (LBP)",climate:"Mediterranean",gdp:"$23B",timezone:"UTC+2",landmark:"Jeita Grotto",funfact:"Lebanon has the oldest continuously inhabited city in the world — Byblos, settled 8,000 years ago.",food:"Kibbeh, Tabbouleh",government:"Parliamentary Republic",independence:"1943",religion:"Islam/Christianity",sport:"Football/Basketball"},
{name:"Maldives",flag:"🇲🇻",capital:"Malé",region:"Asia",continent:"Asia",population:"520K",area:"298 km²",language:"Dhivehi",currency:"Maldivian Rufiyaa (MVR)",climate:"Tropical",gdp:"$6.6B",timezone:"UTC+5",landmark:"Coral Atolls",funfact:"The Maldives is the world's flattest country and the lowest-lying nation — at risk of disappearing due to rising sea levels.",food:"Garudhiya, Mas Huni",government:"Presidential Republic",independence:"1965",religion:"Islam",sport:"Football"},
{name:"Mongolia",flag:"🇲🇳",capital:"Ulaanbaatar",region:"Asia",continent:"Asia",population:"3.4M",area:"1.56M km²",language:"Mongolian",currency:"Mongolian Tögrög (MNT)",climate:"Continental",gdp:"$17B",timezone:"UTC+8",landmark:"Gobi Desert",funfact:"Mongolia has the lowest population density of any country — just 2 people per square kilometre.",food:"Buuz, Tsuivan",government:"Parliamentary Republic",independence:"1921",religion:"Buddhism",sport:"Wrestling/Archery/Horse Racing"},
{name:"North Macedonia",flag:"🇲🇰",capital:"Skopje",region:"Europe",continent:"Europe",population:"2M",area:"25.7K km²",language:"Macedonian/Albanian",currency:"Macedonian Denar (MKD)",climate:"Continental",gdp:"$14B",timezone:"UTC+1",landmark:"Lake Ohrid",funfact:"Lake Ohrid is one of the world's oldest lakes, estimated to be between 4 and 10 million years old.",food:"Tavče Gravče, Ajvar",government:"Parliamentary Republic",independence:"1991",religion:"Christianity/Islam",sport:"Football"},
{name:"Oman",flag:"🇴🇲",capital:"Muscat",region:"Asia",continent:"Asia",population:"4.5M",area:"309K km²",language:"Arabic",currency:"Omani Rial (OMR)",climate:"Desert",gdp:"$104B",timezone:"UTC+4",landmark:"Sultan Qaboos Grand Mosque",funfact:"Oman has been one of the world's most important maritime trading nations for over 2,500 years.",food:"Shuwa, Harees",government:"Absolute Monarchy",independence:"1650",religion:"Islam",sport:"Football"},
{name:"Qatar",flag:"🇶🇦",capital:"Doha",region:"Asia",continent:"Asia",population:"2.9M",area:"11.6K km²",language:"Arabic",currency:"Qatari Riyal (QAR)",climate:"Desert",gdp:"$222B",timezone:"UTC+3",landmark:"Museum of Islamic Art",funfact:"Qatar has the highest GDP per capita in the world and hosted the 2022 FIFA World Cup.",food:"Machboos, Madrouba",government:"Absolute Monarchy",independence:"1971",religion:"Islam",sport:"Football"},
{name:"Tajikistan",flag:"🇹🇯",capital:"Dushanbe",region:"Asia",continent:"Asia",population:"9.9M",area:"143K km²",language:"Tajik/Russian",currency:"Tajikistani Somoni (TJS)",climate:"Continental",gdp:"$10B",timezone:"UTC+5",landmark:"Pamir Mountains",funfact:"Over 93% of Tajikistan is covered by mountains, making it the most mountainous country in Central Asia.",food:"Qurutob, Oshi Palov",government:"Presidential Republic",independence:"1991",religion:"Islam",sport:"Football/Wrestling"},
{name:"Timor-Leste",flag:"🇹🇱",capital:"Dili",region:"Asia",continent:"Asia",population:"1.3M",area:"14.9K km²",language:"Tetum/Portuguese",currency:"US Dollar (USD)",climate:"Tropical",gdp:"$1.9B",timezone:"UTC+9",landmark:"Cristo Rei of Dili",funfact:"Timor-Leste (East Timor) is one of the world's newest countries, gaining independence from Indonesia in 2002.",food:"Ikan Pepes, Batar Daan",government:"Semi-presidential Republic",independence:"2002",religion:"Christianity",sport:"Football"},
{name:"Turkmenistan",flag:"🇹🇲",capital:"Ashgabat",region:"Asia",continent:"Asia",population:"6M",area:"488K km²",language:"Turkmen",currency:"Turkmenistani Manat (TMT)",climate:"Desert",gdp:"$45B",timezone:"UTC+5",landmark:"Door to Hell (Darvaza Gas Crater)",funfact:"Turkmenistan's Darvaza Gas Crater, known as the Door to Hell, has been burning continuously since 1971.",food:"Plov, Çekdirme",government:"Presidential Republic",independence:"1991",religion:"Islam",sport:"Football"},
{name:"Andorra",flag:"🇦🇩",capital:"Andorra la Vella",region:"Europe",continent:"Europe",population:"77K",area:"468 km²",language:"Catalan",currency:"Euro (EUR)",climate:"Alpine",gdp:"$3.3B",timezone:"UTC+1",landmark:"Casa de la Vall",funfact:"Andorra la Vella is the highest capital city in Europe at 1,023 metres above sea level.",food:"Escudella, Trinxat",government:"Parliamentary Co-Principality",independence:"1278",religion:"Christianity",sport:"Skiing/Football"},
{name:"Belarus",flag:"🇧🇾",capital:"Minsk",region:"Europe",continent:"Europe",population:"9.4M",area:"207K km²",language:"Belarusian/Russian",currency:"Belarusian Ruble (BYN)",climate:"Continental",gdp:"$73B",timezone:"UTC+3",landmark:"Mir Castle",funfact:"Belarus has more medieval castles per square kilometre than anywhere else in Europe.",food:"Draniki, Machanka",government:"Presidential Republic",independence:"1991",religion:"Christianity",sport:"Ice Hockey/Football"},
{name:"Estonia",flag:"🇪🇪",capital:"Tallinn",region:"Europe",continent:"Europe",population:"1.3M",area:"45.2K km²",language:"Estonian",currency:"Euro (EUR)",climate:"Continental",gdp:"$40B",timezone:"UTC+2",landmark:"Tallinn Old Town",funfact:"Estonia is the most digital country in the world — it was the first country to hold legally binding elections over the internet.",food:"Verivorst, Kama",government:"Parliamentary Republic",independence:"1918",religion:"Christianity",sport:"Football/Basketball"},
{name:"Kosovo",flag:"🇽🇰",capital:"Pristina",region:"Europe",continent:"Europe",population:"1.8M",area:"10.9K km²",language:"Albanian/Serbian",currency:"Euro (EUR)",climate:"Continental",gdp:"$10B",timezone:"UTC+1",landmark:"Rugova Canyon",funfact:"Kosovo declared independence from Serbia in 2008 and is one of the world's newest countries.",food:"Flija, Tavë Kosi",government:"Parliamentary Republic",independence:"2008",religion:"Islam",sport:"Football"},
{name:"Latvia",flag:"🇱🇻",capital:"Riga",region:"Europe",continent:"Europe",population:"1.8M",area:"64.6K km²",language:"Latvian",currency:"Euro (EUR)",climate:"Continental",gdp:"$42B",timezone:"UTC+2",landmark:"Riga Old Town",funfact:"Riga's Old Town is a UNESCO site with the world's finest collection of Art Nouveau architecture.",food:"Grey Peas with Bacon, Rye Bread",government:"Parliamentary Republic",independence:"1918",religion:"Christianity",sport:"Ice Hockey/Football"},
{name:"Liechtenstein",flag:"🇱🇮",capital:"Vaduz",region:"Europe",continent:"Europe",population:"38K",area:"160 km²",language:"German",currency:"Swiss Franc (CHF)",climate:"Alpine",gdp:"$7B",timezone:"UTC+1",landmark:"Vaduz Castle",funfact:"Liechtenstein is one of only two doubly landlocked countries in the world (surrounded by landlocked countries).",food:"Käsknöpfle, Ribel",government:"Constitutional Monarchy",independence:"1806",religion:"Christianity",sport:"Football/Skiing"},
{name:"Lithuania",flag:"🇱🇹",capital:"Vilnius",region:"Europe",continent:"Europe",population:"2.8M",area:"65.3K km²",language:"Lithuanian",currency:"Euro (EUR)",climate:"Continental",gdp:"$72B",timezone:"UTC+2",landmark:"Hill of Crosses",funfact:"The Hill of Crosses in Lithuania has over 100,000 crosses placed there as an act of peaceful resistance.",food:"Cepelinai, Šaltibarščiai",government:"Parliamentary Republic",independence:"1918",religion:"Christianity",sport:"Basketball/Football"},
{name:"Luxembourg",flag:"🇱🇺",capital:"Luxembourg City",region:"Europe",continent:"Europe",population:"650K",area:"2.6K km²",language:"Luxembourgish/French/German",currency:"Euro (EUR)",climate:"Oceanic",gdp:"$87B",timezone:"UTC+1",landmark:"Vianden Castle",funfact:"Luxembourg has the highest GDP per capita in the entire European Union.",food:"Judd mat Gaardebounen, Kniddelen",government:"Constitutional Monarchy",independence:"1839",religion:"Christianity",sport:"Football"},
{name:"Malta",flag:"🇲🇹",capital:"Valletta",region:"Europe",continent:"Europe",population:"520K",area:"316 km²",language:"Maltese/English",currency:"Euro (EUR)",climate:"Mediterranean",gdp:"$18B",timezone:"UTC+1",landmark:"Valletta Bastions",funfact:"Malta's capital Valletta is the smallest national capital city in the EU by area.",food:"Pastizzi, Fenkata",government:"Parliamentary Republic",independence:"1964",religion:"Christianity",sport:"Football"},
{name:"Moldova",flag:"🇲🇩",capital:"Chișinău",region:"Europe",continent:"Europe",population:"2.6M",area:"33.8K km²",language:"Moldovan/Romanian",currency:"Moldovan Leu (MDL)",climate:"Continental",gdp:"$15B",timezone:"UTC+2",landmark:"Orheiul Vechi",funfact:"Moldova is the world's largest wine exporter per capita and has some of the world's biggest wine cellars.",food:"Mămăligă, Sarmale",government:"Parliamentary Republic",independence:"1991",religion:"Christianity",sport:"Football/Wrestling"},
{name:"Monaco",flag:"🇲🇨",capital:"Monaco",region:"Europe",continent:"Europe",population:"36K",area:"2.02 km²",language:"French",currency:"Euro (EUR)",climate:"Mediterranean",gdp:"$7.2B",timezone:"UTC+1",landmark:"Monte Carlo Casino",funfact:"Monaco is the world's most densely populated country and the second smallest in the world.",food:"Barbagiuan, Socca",government:"Constitutional Monarchy",independence:"1297",religion:"Christianity",sport:"Formula 1/Football"},
{name:"Montenegro",flag:"🇲🇪",capital:"Podgorica",region:"Europe",continent:"Europe",population:"620K",area:"13.8K km²",language:"Montenegrin",currency:"Euro (EUR)",climate:"Mediterranean/Continental",gdp:"$7B",timezone:"UTC+1",landmark:"Bay of Kotor",funfact:"Montenegro means Black Mountain in its native language, named after the dark appearance of Mount Lovćen.",food:"Kacamak, Njeguški Pršut",government:"Parliamentary Republic",independence:"2006",religion:"Christianity",sport:"Football/Basketball"},
{name:"San Marino",flag:"🇸🇲",capital:"San Marino City",region:"Europe",continent:"Europe",population:"34K",area:"61 km²",language:"Italian",currency:"Euro (EUR)",climate:"Mediterranean",gdp:"$1.9B",timezone:"UTC+1",landmark:"Guaita Tower",funfact:"San Marino claims to be the world's oldest republic, founded in 301 AD.",food:"Piadina, Torta Tre Monti",government:"Parliamentary Republic",independence:"301 AD",religion:"Christianity",sport:"Football"},
{name:"Slovakia",flag:"🇸🇰",capital:"Bratislava",region:"Europe",continent:"Europe",population:"5.5M",area:"49K km²",language:"Slovak",currency:"Euro (EUR)",climate:"Continental",gdp:"$115B",timezone:"UTC+1",landmark:"Bratislava Castle",funfact:"Slovakia has more castles and chateaux per capita than any other country in the world.",food:"Bryndzové Halušky, Kapustnica",government:"Parliamentary Republic",independence:"1993",religion:"Christianity",sport:"Football/Ice Hockey"},
{name:"Slovenia",flag:"🇸🇮",capital:"Ljubljana",region:"Europe",continent:"Europe",population:"2.1M",area:"20.3K km²",language:"Slovene",currency:"Euro (EUR)",climate:"Continental",gdp:"$62B",timezone:"UTC+1",landmark:"Lake Bled",funfact:"Slovenia was the first former Yugoslav republic to join the EU and NATO, and has the highest forest coverage in Europe after Finland.",food:"Potica, Štruklji",government:"Parliamentary Republic",independence:"1991",religion:"Christianity",sport:"Football/Skiing"},
{name:"Vatican City",flag:"🇻🇦",capital:"Vatican City",region:"Europe",continent:"Europe",population:"800",area:"0.44 km²",language:"Italian/Latin",currency:"Euro (EUR)",climate:"Mediterranean",gdp:"N/A",timezone:"UTC+1",landmark:"St. Peter's Basilica",funfact:"Vatican City is the world's smallest country by both area and population, and is home to the world's largest church.",food:"Roman Cuisine",government:"Ecclesiastical Monarchy",independence:"1929",religion:"Christianity",sport:"Football"},
{name:"Antigua and Barbuda",flag:"🇦🇬",capital:"Saint John's",region:"Americas",continent:"North America",population:"100K",area:"442 km²",language:"English",currency:"East Caribbean Dollar (XCD)",climate:"Tropical",gdp:"$1.8B",timezone:"UTC-4",landmark:"Nelson's Dockyard",funfact:"Antigua has 365 beaches — one for every day of the year.",food:"Fungee and Pepperpot, Ducana",government:"Parliamentary Democracy",independence:"1981",religion:"Christianity",sport:"Cricket"},
{name:"Bahamas",flag:"🇧🇸",capital:"Nassau",region:"Americas",continent:"North America",population:"400K",area:"13.9K km²",language:"English",currency:"Bahamian Dollar (BSD)",climate:"Tropical",gdp:"$13B",timezone:"UTC-5",landmark:"Exuma Cays",funfact:"The Bahamas was the first place Christopher Columbus landed in the Americas in 1492.",food:"Conch Salad, Cracked Conch",government:"Parliamentary Democracy",independence:"1973",religion:"Christianity",sport:"Cricket/Football"},
{name:"Barbados",flag:"🇧🇧",capital:"Bridgetown",region:"Americas",continent:"North America",population:"280K",area:"430 km²",language:"English/Bajan Creole",currency:"Barbadian Dollar (BBD)",climate:"Tropical",gdp:"$5.6B",timezone:"UTC-4",landmark:"Harrison's Cave",funfact:"Barbados is the birthplace of rum — the earliest records of rum production date to the 1620s.",food:"Cou-Cou and Flying Fish, Macaroni Pie",government:"Parliamentary Republic",independence:"1966",religion:"Christianity",sport:"Cricket"},
{name:"Belize",flag:"🇧🇿",capital:"Belmopan",region:"Americas",continent:"North America",population:"430K",area:"22.9K km²",language:"English/Spanish/Creole",currency:"Belize Dollar (BZD)",climate:"Tropical",gdp:"$2.1B",timezone:"UTC-6",landmark:"Great Blue Hole",funfact:"The Great Blue Hole in Belize is the world's largest sea sinkhole, measuring 300 metres across and 125 metres deep.",food:"Rice and Beans, Stew Chicken",government:"Parliamentary Democracy",independence:"1981",religion:"Christianity",sport:"Football"},
{name:"Costa Rica",flag:"🇨🇷",capital:"San José",region:"Americas",continent:"North America",population:"5.2M",area:"51.1K km²",language:"Spanish",currency:"Costa Rican Colón (CRC)",climate:"Tropical",gdp:"$67B",timezone:"UTC-6",landmark:"Arenal Volcano",funfact:"Costa Rica has no standing army and has been at peace since 1948, allocating its defense budget to education.",food:"Gallo Pinto, Casado",government:"Presidential Republic",independence:"1821",religion:"Christianity",sport:"Football"},
{name:"Dominican Republic",flag:"🇩🇴",capital:"Santo Domingo",region:"Americas",continent:"North America",population:"11M",area:"48.7K km²",language:"Spanish",currency:"Dominican Peso (DOP)",climate:"Tropical",gdp:"$114B",timezone:"UTC-4",landmark:"Colonial Zone of Santo Domingo",funfact:"Santo Domingo is the oldest continuously inhabited European city in the Americas, founded in 1498.",food:"Sancocho, La Bandera",government:"Presidential Republic",independence:"1844",religion:"Christianity",sport:"Baseball"},
{name:"El Salvador",flag:"🇸🇻",capital:"San Salvador",region:"Americas",continent:"North America",population:"6.5M",area:"21K km²",language:"Spanish",currency:"US Dollar (USD)",climate:"Tropical",gdp:"$34B",timezone:"UTC-6",landmark:"Santa Ana Volcano",funfact:"El Salvador was the first country in the world to adopt Bitcoin as legal tender, in 2021.",food:"Pupusas, Curtido",government:"Presidential Republic",independence:"1821",religion:"Christianity",sport:"Football"},
{name:"Grenada",flag:"🇬🇩",capital:"St. George's",region:"Americas",continent:"North America",population:"110K",area:"348 km²",language:"English",currency:"East Caribbean Dollar (XCD)",climate:"Tropical",gdp:"$1.2B",timezone:"UTC-4",landmark:"Grand Etang Lake",funfact:"Grenada is known as the Spice Isle — it is the world's second largest producer of nutmeg.",food:"Oil Down, Callaloo",government:"Parliamentary Democracy",independence:"1974",religion:"Christianity",sport:"Cricket"},
{name:"Honduras",flag:"🇭🇳",capital:"Tegucigalpa",region:"Americas",continent:"North America",population:"10M",area:"112K km²",language:"Spanish",currency:"Honduran Lempira (HNL)",climate:"Tropical",gdp:"$31B",timezone:"UTC-6",landmark:"Copán Ruins",funfact:"Honduras contains the Copán Mayan ruins, which include the world's longest hieroglyphic stairway.",food:"Baleadas, Sopa de Caracol",government:"Presidential Republic",independence:"1821",religion:"Christianity",sport:"Football"},
{name:"Nicaragua",flag:"🇳🇮",capital:"Managua",region:"Americas",continent:"North America",population:"6.8M",area:"130K km²",language:"Spanish",currency:"Nicaraguan Córdoba (NIO)",climate:"Tropical",gdp:"$16B",timezone:"UTC-6",landmark:"Ometepe Island",funfact:"Nicaragua has the largest rainforest in Central America and Lake Nicaragua is the only freshwater lake with sharks.",food:"Vigorón, Nacatamales",government:"Presidential Republic",independence:"1821",religion:"Christianity",sport:"Baseball/Football"},
{name:"Saint Kitts and Nevis",flag:"🇰🇳",capital:"Basseterre",region:"Americas",continent:"North America",population:"53K",area:"261 km²",language:"English",currency:"East Caribbean Dollar (XCD)",climate:"Tropical",gdp:"$1.1B",timezone:"UTC-4",landmark:"Brimstone Hill Fortress",funfact:"Saint Kitts and Nevis is the smallest country in the Western Hemisphere by both area and population.",food:"Saltfish, Goat Water",government:"Parliamentary Democracy",independence:"1983",religion:"Christianity",sport:"Cricket"},
{name:"Saint Lucia",flag:"🇱🇨",capital:"Castries",region:"Americas",continent:"North America",population:"180K",area:"616 km²",language:"English/Creole",currency:"East Caribbean Dollar (XCD)",climate:"Tropical",gdp:"$2B",timezone:"UTC-4",landmark:"The Pitons",funfact:"Saint Lucia has the highest Nobel Prize per capita rate in the world — two laureates from a population of just 180,000.",food:"Green Fig and Saltfish, Bouyon",government:"Parliamentary Democracy",independence:"1979",religion:"Christianity",sport:"Cricket"},
{name:"Trinidad and Tobago",flag:"🇹🇹",capital:"Port of Spain",region:"Americas",continent:"North America",population:"1.4M",area:"5.13K km²",language:"English/Creole",currency:"Trinidad and Tobago Dollar (TTD)",climate:"Tropical",gdp:"$23B",timezone:"UTC-4",landmark:"Pitch Lake",funfact:"Trinidad is the birthplace of steelpan music and the Carnival, and has the world's largest natural asphalt lake.",food:"Doubles, Pelau",government:"Parliamentary Republic",independence:"1962",religion:"Christianity/Hinduism",sport:"Cricket/Football"},
{name:"Kiribati",flag:"🇰🇮",capital:"South Tarawa",region:"Oceania",continent:"Oceania",population:"120K",area:"811 km²",language:"English/Gilbertese",currency:"Australian Dollar (AUD)",climate:"Tropical",gdp:"$0.2B",timezone:"UTC+12 to +14",landmark:"Phoenix Islands",funfact:"Kiribati is the first country to experience each new day — it straddles the International Date Line.",food:"Palusami, Te Bua Bua",government:"Presidential Republic",independence:"1979",religion:"Christianity",sport:"Football"},
{name:"Marshall Islands",flag:"🇲🇭",capital:"Majuro",region:"Oceania",continent:"Oceania",population:"42K",area:"181 km²",language:"Marshallese/English",currency:"US Dollar (USD)",climate:"Tropical",gdp:"$0.25B",timezone:"UTC+12",landmark:"Bikini Atoll",funfact:"Bikini Atoll in the Marshall Islands was the site of 23 nuclear bomb tests between 1946 and 1958.",food:"Breadfruit, Coconut",government:"Parliamentary Republic",independence:"1986",religion:"Christianity",sport:"Outrigger Canoe Racing"},
{name:"Micronesia",flag:"🇫🇲",capital:"Palikir",region:"Oceania",continent:"Oceania",population:"115K",area:"702 km²",language:"English",currency:"US Dollar (USD)",climate:"Tropical",gdp:"$0.4B",timezone:"UTC+10 to +11",landmark:"Nan Madol Ruins",funfact:"Micronesia's Nan Madol is a series of ancient stone islands built on a coral reef — sometimes called the Venice of the Pacific.",food:"Taro, Breadfruit",government:"Federal Republic",independence:"1986",religion:"Christianity",sport:"Football"},
{name:"Nauru",flag:"🇳🇷",capital:"Yaren",region:"Oceania",continent:"Oceania",population:"10K",area:"21 km²",language:"Nauruan/English",currency:"Australian Dollar (AUD)",climate:"Tropical",gdp:"$0.13B",timezone:"UTC+12",landmark:"Buada Lagoon",funfact:"Nauru is the world's smallest island nation and the third smallest country in the world.",food:"Fish, Coconut",government:"Parliamentary Republic",independence:"1968",religion:"Christianity",sport:"Australian Rules Football"},
{name:"Palau",flag:"🇵🇼",capital:"Ngerulmud",region:"Oceania",continent:"Oceania",population:"18K",area:"459 km²",language:"Palauan/English",currency:"US Dollar (USD)",climate:"Tropical",gdp:"$0.27B",timezone:"UTC+9",landmark:"Rock Islands",funfact:"Palau's Jellyfish Lake contains millions of golden jellyfish that have lost their sting through evolution.",food:"Taro, Seafood",government:"Presidential Republic",independence:"1994",religion:"Christianity",sport:"Football"},
{name:"Solomon Islands",flag:"🇸🇧",capital:"Honiara",region:"Oceania",continent:"Oceania",population:"720K",area:"28.9K km²",language:"English/Pijin",currency:"Solomon Islands Dollar (SBD)",climate:"Tropical",gdp:"$1.6B",timezone:"UTC+11",landmark:"Marovo Lagoon",funfact:"The Solomon Islands have the world's largest saltwater lagoon — Marovo Lagoon.",food:"Poi, Kokoda",government:"Parliamentary Democracy",independence:"1978",religion:"Christianity",sport:"Football/Rugby"},
{name:"Tuvalu",flag:"🇹🇻",capital:"Funafuti",region:"Oceania",continent:"Oceania",population:"11K",area:"26 km²",language:"Tuvaluan/English",currency:"Australian Dollar (AUD)",climate:"Tropical",gdp:"$0.06B",timezone:"UTC+12",landmark:"Funafuti Atoll",funfact:"Tuvalu is the fourth smallest country in the world and may become uninhabitable due to rising sea levels by 2050.",food:"Pulaka, Fish",government:"Parliamentary Democracy",independence:"1978",religion:"Christianity",sport:"Football"},
{name:"Vanuatu",flag:"🇻🇺",capital:"Port Vila",region:"Oceania",continent:"Oceania",population:"320K",area:"12.2K km²",language:"Bislama/English/French",currency:"Vanuatu Vatu (VUV)",climate:"Tropical",gdp:"$1B",timezone:"UTC+11",landmark:"Mount Yasur Volcano",funfact:"Vanuatu has the world's most accessible active volcano — Mount Yasur, which you can walk up to the rim.",food:"Lap Lap, Tuluk",government:"Parliamentary Republic",independence:"1980",religion:"Christianity",sport:"Rugby/Football"},
];
const currencies=[
{flag:"🇺🇸",country:"United States",name:"US Dollar",code:"USD",rate:1.00,symbol:"$"},{flag:"🇪🇺",country:"Eurozone",name:"Euro",code:"EUR",rate:0.92,symbol:"€"},{flag:"🇬🇧",country:"United Kingdom",name:"British Pound",code:"GBP",rate:0.79,symbol:"£"},{flag:"🇯🇵",country:"Japan",name:"Japanese Yen",code:"JPY",rate:149.50,symbol:"¥"},{flag:"🇨🇳",country:"China",name:"Chinese Yuan",code:"CNY",rate:7.24,symbol:"¥"},{flag:"🇮🇳",country:"India",name:"Indian Rupee",code:"INR",rate:83.12,symbol:"₹"},{flag:"🇧🇷",country:"Brazil",name:"Brazilian Real",code:"BRL",rate:4.97,symbol:"R$"},{flag:"🇷🇺",country:"Russia",name:"Russian Ruble",code:"RUB",rate:91.20,symbol:"₽"},{flag:"🇨🇦",country:"Canada",name:"Canadian Dollar",code:"CAD",rate:1.36,symbol:"C$"},{flag:"🇦🇺",country:"Australia",name:"Australian Dollar",code:"AUD",rate:1.53,symbol:"A$"},{flag:"🇰🇷",country:"South Korea",name:"South Korean Won",code:"KRW",rate:1325,symbol:"₩"},{flag:"🇲🇽",country:"Mexico",name:"Mexican Peso",code:"MXN",rate:17.15,symbol:"$"},{flag:"🇮🇩",country:"Indonesia",name:"Indonesian Rupiah",code:"IDR",rate:15680,symbol:"Rp"},{flag:"🇹🇷",country:"Turkey",name:"Turkish Lira",code:"TRY",rate:32.15,symbol:"₺"},{flag:"🇸🇦",country:"Saudi Arabia",name:"Saudi Riyal",code:"SAR",rate:3.75,symbol:"﷼"},{flag:"🇿🇦",country:"South Africa",name:"South African Rand",code:"ZAR",rate:18.63,symbol:"R"},{flag:"🇸🇬",country:"Singapore",name:"Singapore Dollar",code:"SGD",rate:1.35,symbol:"S$"},{flag:"🇭🇰",country:"Hong Kong",name:"HK Dollar",code:"HKD",rate:7.82,symbol:"HK$"},{flag:"🇳🇴",country:"Norway",name:"Norwegian Krone",code:"NOK",rate:10.56,symbol:"kr"},{flag:"🇸🇪",country:"Sweden",name:"Swedish Krona",code:"SEK",rate:10.42,symbol:"kr"},{flag:"🇩🇰",country:"Denmark",name:"Danish Krone",code:"DKK",rate:6.92,symbol:"kr"},{flag:"🇳🇿",country:"New Zealand",name:"NZ Dollar",code:"NZD",rate:1.63,symbol:"NZ$"},{flag:"🇨🇭",country:"Switzerland",name:"Swiss Franc",code:"CHF",rate:0.90,symbol:"Fr"},{flag:"🇵🇱",country:"Poland",name:"Polish Zloty",code:"PLN",rate:4.05,symbol:"zł"},{flag:"🇨🇿",country:"Czech Republic",name:"Czech Koruna",code:"CZK",rate:23.20,symbol:"Kč"},{flag:"🇭🇺",country:"Hungary",name:"Hungarian Forint",code:"HUF",rate:362,symbol:"Ft"},{flag:"🇷🇴",country:"Romania",name:"Romanian Leu",code:"RON",rate:4.67,symbol:"lei"},{flag:"🇹🇭",country:"Thailand",name:"Thai Baht",code:"THB",rate:35.20,symbol:"฿"},{flag:"🇲🇾",country:"Malaysia",name:"Malaysian Ringgit",code:"MYR",rate:4.72,symbol:"RM"},{flag:"🇵🇭",country:"Philippines",name:"Philippine Peso",code:"PHP",rate:56.20,symbol:"₱"},{flag:"🇻🇳",country:"Vietnam",name:"Vietnamese Dong",code:"VND",rate:24580,symbol:"₫"},{flag:"🇵🇰",country:"Pakistan",name:"Pakistani Rupee",code:"PKR",rate:278,symbol:"₨"},{flag:"🇧🇩",country:"Bangladesh",name:"Bangladeshi Taka",code:"BDT",rate:110,symbol:"৳"},{flag:"🇪🇬",country:"Egypt",name:"Egyptian Pound",code:"EGP",rate:30.90,symbol:"£"},{flag:"🇳🇬",country:"Nigeria",name:"Nigerian Naira",code:"NGN",rate:1550,symbol:"₦"},{flag:"🇰🇪",country:"Kenya",name:"Kenyan Shilling",code:"KES",rate:129.5,symbol:"KSh"},{flag:"🇬🇭",country:"Ghana",name:"Ghanaian Cedi",code:"GHS",rate:12.35,symbol:"₵"},{flag:"🇲🇦",country:"Morocco",name:"Moroccan Dirham",code:"MAD",rate:10.05,symbol:"د.م"},{flag:"🇦🇷",country:"Argentina",name:"Argentine Peso",code:"ARS",rate:876,symbol:"$"},{flag:"🇨🇱",country:"Chile",name:"Chilean Peso",code:"CLP",rate:965,symbol:"$"},{flag:"🇨🇴",country:"Colombia",name:"Colombian Peso",code:"COP",rate:3950,symbol:"$"},{flag:"🇵🇪",country:"Peru",name:"Peruvian Sol",code:"PEN",rate:3.72,symbol:"S/"},{flag:"🇺🇦",country:"Ukraine",name:"Ukrainian Hryvnia",code:"UAH",rate:37.50,symbol:"₴"},{flag:"🇦🇪",country:"UAE",name:"UAE Dirham",code:"AED",rate:3.67,symbol:"د.إ"},{flag:"🇰🇿",country:"Kazakhstan",name:"Kazakhstani Tenge",code:"KZT",rate:467,symbol:"₸"},{flag:"🇺🇿",country:"Uzbekistan",name:"Uzbekistani Som",code:"UZS",rate:12500,symbol:"лв"},{flag:"🇮🇷",country:"Iran",name:"Iranian Rial",code:"IRR",rate:42000,symbol:"﷼"},{flag:"🇮🇶",country:"Iraq",name:"Iraqi Dinar",code:"IQD",rate:1310,symbol:"ع.د"},
];
const animals=[
{emoji:"🐆",name:"Cheetah",country:"Kenya / Africa",desc:"World's fastest land animal at 120 km/h. Found in sub-Saharan Africa's open savannas.",status:"vu"},
{emoji:"🐼",name:"Giant Panda",country:"China",desc:"National symbol of China. Only ~1,800 remain in the wild in bamboo forests.",status:"vu"},
{emoji:"🦘",name:"Kangaroo",country:"Australia",desc:"Can jump 9 metres in a single bound. More kangaroos than people in Australia.",status:"lc"},
{emoji:"🐯",name:"Bengal Tiger",country:"India",desc:"India's national animal and the largest wild cat. Fewer than 3,000 remain.",status:"en"},
{emoji:"🦁",name:"African Lion",country:"Kenya/South Africa",desc:"The only social wild cats, living in prides of up to 30. Males weigh over 200 kg.",status:"vu"},
{emoji:"🦜",name:"Macaw",country:"Brazil",desc:"Brilliantly coloured parrots of the Amazon. Some species live 60+ years.",status:"en"},
{emoji:"🐺",name:"Grey Wolf",country:"Russia/Canada",desc:"Highly intelligent pack hunters found across boreal forests of the northern hemisphere.",status:"lc"},
{emoji:"🦅",name:"Bald Eagle",country:"USA",desc:"US national bird symbolising freedom. Wingspan reaches 2.4 metres.",status:"lc"},
{emoji:"🦒",name:"Giraffe",country:"Kenya/Nigeria",desc:"Tallest animal on Earth at up to 6 metres. Eats leaves from treetops.",status:"vu"},
{emoji:"🐘",name:"African Elephant",country:"Kenya/SA",desc:"Largest land animal. Remarkable memory, strong family bonds, and emotional intelligence.",status:"vu"},
{emoji:"🐧",name:"Little Penguin",country:"New Zealand/Australia",desc:"World's smallest penguin at 33 cm. Nests in coastal burrows.",status:"lc"},
{emoji:"🦊",name:"Arctic Fox",country:"Norway/Russia",desc:"Coat changes from white in winter to brown in summer. Perfectly adapted to Arctic cold.",status:"lc"},
{emoji:"🐊",name:"Nile Crocodile",country:"Egypt/Kenya",desc:"Up to 6 metres long. Strongest bite force of any living animal.",status:"lc"},
{emoji:"🦩",name:"Flamingo",country:"Peru/Spain",desc:"Gets its pink colour from shrimp and algae it eats. Lives in large noisy colonies.",status:"lc"},
{emoji:"🐉",name:"Komodo Dragon",country:"Indonesia",desc:"World's largest lizard at 3 metres. Can detect prey from 10 km away.",status:"en"},
{emoji:"🦙",name:"Llama",country:"Peru",desc:"Native to the Andes. Used as pack animals and for wool for thousands of years.",status:"lc"},
{emoji:"🐨",name:"Koala",country:"Australia",desc:"Iconic Australian marsupial. Sleeps up to 22 hours a day in eucalyptus trees.",status:"vu"},
{emoji:"🐆",name:"Snow Leopard",country:"Nepal/China",desc:"Elusive big cat of the Himalayas. Can leap 15 metres in a single jump.",status:"vu"},
{emoji:"🦏",name:"Rhinoceros",country:"South Africa/Kenya",desc:"One of the oldest mammals. Being poached to near extinction for their horns.",status:"en"},
{emoji:"🦋",name:"Blue Morpho Butterfly",country:"Brazil/Colombia",desc:"Wings span up to 20 cm. Their iridescent blue colour comes from light reflection.",status:"lc"},
];
const farming=[
{emoji:"🌾",country:"India",type:"Rice & Wheat Farming",desc:"One of the world's largest rice and wheat producers. The 1960s Green Revolution transformed agriculture.",crops:["🌾 Wheat","🍚 Rice","🌿 Lentils","🧅 Onions","🫚 Cotton"]},
{emoji:"☕",country:"Brazil",type:"Coffee & Soybean Agriculture",desc:"World's #1 coffee producer for 150+ years. Also a top exporter of soybeans and sugarcane.",crops:["☕ Coffee","🌱 Soybeans","🍊 Oranges","🍬 Sugarcane","🌽 Corn"]},
{emoji:"🍷",country:"France",type:"Viticulture & Mixed Farming",desc:"World-renowned for wine. Bordeaux, Champagne, and Burgundy are legendary wine regions.",crops:["🍇 Grapes","🌾 Wheat","🥛 Dairy","🥕 Vegetables","🌻 Sunflower"]},
{emoji:"🍚",country:"China",type:"Rice, Tea & Vegetable Farming",desc:"World's largest producer of rice, wheat, vegetables, and tea. Has 500 million farmers.",crops:["🍚 Rice","🍵 Tea","🌾 Wheat","🥬 Vegetables","🍑 Peaches"]},
{emoji:"🌽",country:"USA",type:"Industrial & Precision Farming",desc:"World's top corn and soybean producer. The Midwest is known as the 'breadbasket of the world'.",crops:["🌽 Corn","🌱 Soybeans","🌾 Wheat","🍎 Apples","🥩 Livestock"]},
{emoji:"🍫",country:"Ghana",type:"Cocoa & Root Crop Farming",desc:"World's 2nd largest cocoa producer. Smallholder farmers grow cocoa with cassava and yam.",crops:["🍫 Cocoa","🥔 Yam","🍌 Plantain","🥜 Groundnuts","🌿 Cassava"]},
{emoji:"🥑",country:"Mexico",type:"Tropical & Traditional Farming",desc:"Top global avocado producer. Traditional milpa farming (corn, beans, squash) dates back 9,000 years.",crops:["🥑 Avocado","🌶️ Chilli","🌽 Maize","🫘 Beans","🍓 Strawberries"]},
{emoji:"🐑",country:"New Zealand",type:"Pastoral Livestock Farming",desc:"6 sheep per person. World-famous for sheep, dairy, kiwifruit, and exported butter.",crops:["🐑 Sheep","🐄 Dairy","🥝 Kiwifruit","🍎 Apples","🦌 Deer"]},
{emoji:"🍅",country:"Italy",type:"Mediterranean Mixed Farming",desc:"Olive groves, vineyards, and vegetable gardens with deep regional traditions.",crops:["🍅 Tomatoes","🫒 Olives","🍇 Grapes","🧀 Cheese","🌾 Durum Wheat"]},
{emoji:"🌻",country:"Russia",type:"Grain & Sunflower Farming",desc:"Among the world's largest wheat exporters. The Black Earth belt is incredibly fertile.",crops:["🌾 Wheat","🌻 Sunflower","🥔 Potatoes","🌱 Barley","🥛 Dairy"]},
{emoji:"🍵",country:"Japan",type:"Precision & Terraced Farming",desc:"Intensive farming on terraced hillsides. Famous for high-quality rice, matcha, and wagyu beef.",crops:["🍚 Rice","🍵 Matcha","🐄 Wagyu","🍠 Sweet Potato","🌊 Seaweed"]},
{emoji:"🌿",country:"Kenya",type:"Tea & Horticulture Farming",desc:"Africa's top tea exporter and world's largest cut-flower exporter to Europe.",crops:["🍵 Tea","🌹 Flowers","☕ Coffee","🌽 Maize","🫘 Beans"]},
];
const picnicSpots=[
{flag:"🇫🇷",country:"France",spot:"Champ de Mars, Paris",emoji:"🗼",desc:"Picnic with a direct view of the Eiffel Tower. A beloved Parisian tradition.",tags:["🌳 Green lawn","🗼 Eiffel view","🍷 Wine friendly","⭐ Iconic"]},
{flag:"🇦🇺",country:"Australia",spot:"Royal Botanic Garden, Sydney",emoji:"🌿",desc:"Sprawling gardens with Opera House and Harbour views. 7,500 plant species.",tags:["🦜 Wildlife","🌊 Harbour view","🌸 Gardens","☀️ Sunny"]},
{flag:"🇯🇵",country:"Japan",spot:"Maruyama Park, Kyoto",emoji:"🌸",desc:"Famous for cherry blossom season. Locals picnic under 700-year-old weeping cherry trees.",tags:["🌸 Cherry blossoms","🏯 Historic","🍡 Street food","🌿 Peaceful"]},
{flag:"🇧🇷",country:"Brazil",spot:"Ibirapuera Park, São Paulo",emoji:"🌳",desc:"Brazil's most visited park. 158 hectares of lakes and cycling paths in the city.",tags:["🚴 Cycling","🏞️ Lakes","🌳 Forest","🎭 Cultural"]},
{flag:"🇮🇳",country:"India",spot:"Lodhi Garden, New Delhi",emoji:"🕌",desc:"90-acre park with medieval Mughal tombs. A peaceful escape in the capital.",tags:["🕌 Heritage","🌺 Flowers","🐦 Birds","🏛️ History"]},
{flag:"🇬🇧",country:"UK",spot:"Hyde Park, London",emoji:"🎡",desc:"London's most famous park: Serpentine Lake, meadows, and summer concerts.",tags:["🌊 Lake","🎡 Events","🐦 Wildlife","🌻 Meadows"]},
{flag:"🇮🇹",country:"Italy",spot:"Villa Borghese, Rome",emoji:"🏛️",desc:"80-hectare park on a hilltop with city views, rowing boats, and art galleries.",tags:["🏛️ Art museum","🚣 Boating","🌲 Pine trees","🗺️ City views"]},
{flag:"🇰🇪",country:"Kenya",spot:"Karura Forest, Nairobi",emoji:"🌲",desc:"1,000-acre urban forest with waterfalls and cycling trails inside the capital.",tags:["🌊 Waterfall","🦋 Butterflies","🚴 Trails","🌿 Forest"]},
{flag:"🇨🇦",country:"Canada",spot:"Stanley Park, Vancouver",emoji:"🌊",desc:"400-hectare rainforest surrounded by ocean — beaches, totem poles, mountains.",tags:["🌊 Ocean","🌲 Rainforest","🦅 Eagles","🏔️ Mountains"]},
{flag:"🇳🇴",country:"Norway",spot:"Frogner Park, Oslo",emoji:"🗿",desc:"World's largest sculpture park — 212 bronze and granite figures by Vigeland.",tags:["🗿 Sculptures","🌷 Rose garden","⛸️ Ice rink","☮️ Peaceful"]},
{flag:"🇳🇿",country:"New Zealand",spot:"Cornwall Park, Auckland",emoji:"🐄",desc:"170-hectare park with grazing sheep, cows, and volcanic views.",tags:["🐄 Farm animals","🌋 Volcano","🌳 Oak trees","🌅 Sunset views"]},
{flag:"🇲🇦",country:"Morocco",spot:"Majorelle Garden, Marrakech",emoji:"🎨",desc:"Vivid cobalt-blue botanical garden. Once the retreat of Yves Saint Laurent.",tags:["🎨 Art","🌵 Cacti","🦜 Birds","💙 Cobalt blue"]},
];
const concepts=[
{icon:"🧩",title:"Single Responsibility",desc:"Each microservice does ONE thing well and owns its own data. No service reaches into another's database.",eg:"🌍 Geography Service handles countries only — not weather or animals"},
{icon:"🔀",title:"API Gateway",desc:"A single entry point routing all client requests to the right service. Handles auth, rate limiting, and load balancing.",eg:"GET /api/country/Japan → routes to Geography Service :3001"},
{icon:"📦",title:"Independent Deployment",desc:"Each service can be updated, scaled, or restarted without affecting others. Zero-downtime deployments.",eg:"Deploy wildlife-service:v2.1 → other 7 services fully unaffected"},
{icon:"🗄️",title:"Database per Service",desc:"Each service chooses the best database for its needs — SQL, NoSQL, cache, or time-series.",eg:"Currency uses Redis (fast) · Climate uses TimescaleDB (time series)"},
{icon:"📨",title:"Async Messaging",desc:"Services communicate via Kafka events for non-urgent updates — avoids tight coupling and improves resilience.",eg:"rate.refreshed event → Currency Service updates all connected clients"},
{icon:"🔁",title:"Fault Isolation",desc:"If one service crashes, others keep running. The atlas works even if Farming service goes down.",eg:"Agri Service ❌ → Atlas still shows geography + animals ✅"},
{icon:"📈",title:"Independent Scaling",desc:"Scale only the services under heavy load. Map tiles popular? Scale Map Service × 10, nothing else.",eg:"Map Service: 10 instances · Travel Service: 2 instances"},
{icon:"🐳",title:"Containerization",desc:"Each service runs in its own Docker container — portable and consistent across dev, test, production.",eg:"docker run wildlife-service:latest -p 3006:3006"},
];
const quizQ=[
{cat:"🏛️ Capitals",q:"What is the capital of Australia?",opts:["Sydney","Melbourne","Canberra","Brisbane"],ans:2,ex:"Canberra was purpose-built because Sydney and Melbourne couldn't agree on which should be capital!"},
{cat:"🌍 Geography",q:"Which country has the most time zones?",opts:["Russia","USA","China","France"],ans:3,ex:"France has 12 time zones due to its overseas territories — more than any other country!"},
{cat:"💰 Currency",q:"Which currency is used in Japan?",opts:["Yuan","Won","Yen","Baht"],ans:2,ex:"The Japanese Yen (¥) is one of the world's most traded currencies."},
{cat:"🦁 Animals",q:"Which country is the Giant Panda native to?",opts:["Japan","India","Thailand","China"],ans:3,ex:"Giant Pandas are found only in the bamboo forests of central China."},
{cat:"🌾 Farming",q:"Which country is the world's #1 coffee producer?",opts:["Colombia","Ethiopia","Vietnam","Brazil"],ans:3,ex:"Brazil has been the world's largest coffee producer for over 150 years!"},
{cat:"🏛️ Capitals",q:"What is the capital of Canada?",opts:["Toronto","Vancouver","Ottawa","Montreal"],ans:2,ex:"Ottawa is Canada's capital — many guess Toronto, which is the largest city."},
{cat:"💱 Currency",q:"What currency do most European countries use?",opts:["Franc","Mark","Pound","Euro"],ans:3,ex:"The Euro (€) is used by 20 of the 27 EU member states."},
{cat:"🌍 Geography",q:"Which country has the longest coastline?",opts:["Russia","Australia","Norway","Canada"],ans:3,ex:"Canada has a coastline of 202,080 km — the longest in the world!"},
{cat:"🧺 Picnic",q:"Which city is famous for picnics under the Eiffel Tower?",opts:["London","Rome","Paris","Berlin"],ans:2,ex:"Champ de Mars in Paris is world-famous for picnics with Eiffel Tower views."},
{cat:"🌾 Farming",q:"Which crop is Ghana most famous for producing?",opts:["Coffee","Cocoa","Tea","Wheat"],ans:1,ex:"Ghana is the world's 2nd largest cocoa producer — used to make chocolate!"},
{cat:"🦁 Animals",q:"What is the national bird of the USA?",opts:["Turkey","Hawk","Bald Eagle","Condor"],ans:2,ex:"The Bald Eagle has been the national emblem of the United States since 1782."},
{cat:"🌍 Geography",q:"Which country has the most UNESCO World Heritage Sites?",opts:["China","Spain","France","Italy"],ans:3,ex:"Italy leads the world with the most UNESCO World Heritage Sites!"},
{cat:"💰 Currency",q:"What is the currency of India?",opts:["Taka","Rupee","Dinar","Peso"],ans:1,ex:"The Indian Rupee (₹) is the official currency of India."},
{cat:"🏛️ Capitals",q:"How many capital cities does South Africa have?",opts:["1","2","3","4"],ans:2,ex:"South Africa has 3 capitals: Pretoria (executive), Cape Town (legislative), Bloemfontein (judicial)!"},
{cat:"🌍 Geography",q:"Which country has the most ancient pyramids?",opts:["Egypt","Mexico","Peru","Sudan"],ans:3,ex:"Sudan has over 200 pyramids — more than Egypt!"},
{cat:"🦁 Animals",q:"What is the world's fastest land animal?",opts:["Lion","Cheetah","Horse","Ostrich"],ans:1,ex:"The cheetah can reach speeds of up to 120 km/h in short bursts."},
{cat:"💱 Currency",q:"Which is the world's most traded currency?",opts:["Euro","Yen","US Dollar","Pound"],ans:2,ex:"The US Dollar accounts for about 88% of all foreign exchange transactions worldwide."},
{cat:"🌍 Geography",q:"What is the world's largest country by area?",opts:["Canada","China","USA","Russia"],ans:3,ex:"Russia covers 17.1 million km² — nearly twice the size of Canada."},
{cat:"🌾 Farming",q:"Which country produces the most rice?",opts:["India","Bangladesh","Thailand","China"],ans:3,ex:"China produces about 30% of the world's rice annually."},
{cat:"🏛️ Capitals",q:"What is the capital of Brazil?",opts:["Rio de Janeiro","São Paulo","Brasília","Salvador"],ans:2,ex:"Brasília became Brazil's capital in 1960 — built from scratch as a planned city!"},
];
let selRegion='All', selCountry=null;
let qIdx=0, qScore=0, qAnswered=false, shuffled=[];
function toggleTheme(){
const html=document.documentElement;
const dark=html.getAttribute('data-theme')==='dark';
html.setAttribute('data-theme',dark?'light':'dark');
document.getElementById('themeLabel').textContent=dark?'☀️ Light':'🌙 Dark';
}
function switchPanel(id,btn){
document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
if(btn) btn.classList.add('active');
document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
const panel = document.getElementById('panel-'+id);
if(panel) panel.classList.add('active');
if(id==='currency') renderCurrency();
if(id==='animals') renderAnimals();
if(id==='farming') renderFarming();
if(id==='picnic') renderPicnic();
if(id==='quiz') initQuiz();
if(id==='concepts') renderConcepts();
if(id==='worldmap') renderWorldMap();
if(id==='dailyfacts') renderDailyFacts();
if(id==='landmarks') renderLandmarks();
if(id==='culture') renderCulture();
if(id==='top10') renderTop10();
if(id==='space') renderSpace();
if(id==='records') renderRecords();
if(id==='sysoverview') renderSysOverview();
if(id==='sysflow') renderSysFlow();
if(id==='features') renderFeatures();
if(id==='funcreq') renderFuncReq();
if(id==='nonfuncreq') renderNonFuncReq();
if(id==='timeline') renderTimeline();
if(id==='compare') renderCompare();
if(id==='orgs') renderOrgs();
if(id==='foods') renderFoods();
if(id==='politics') renderPolitics();
if(id==='mapview') renderMapView();
if(id==='searchengine') renderSearchEngine();
if(id==='analytics') renderAnalytics();
if(id==='recommend') renderRecommend();
if(id==='gamify') renderGamify();
if(id==='aichat') renderAIChat();
if(id==='voice') renderVoice();
}
function globalSearchHandler(){
const q=document.getElementById('globalSearch').value.trim().toLowerCase();
const el=document.getElementById('searchResults');
if(!q){el.classList.remove('open');return;}
const cMatches=countries.filter(c=>c.name.toLowerCase().includes(q)||c.capital.toLowerCase().includes(q)||c.landmark.toLowerCase().includes(q)||c.food.toLowerCase().includes(q)||c.language.toLowerCase().includes(q)).slice(0,6);
const currMatches=currencies.filter(c=>c.country.toLowerCase().includes(q)||c.name.toLowerCase().includes(q)||c.code.toLowerCase().includes(q)).slice(0,3);
const anMatches=animals.filter(a=>a.name.toLowerCase().includes(q)||a.country.toLowerCase().includes(q)).slice(0,3);
let html='';
if(cMatches.length){html+=`<div class="sr-section">🗺️ Countries</div>`;html+=cMatches.map(c=>`<div class="sr-item" onclick="goToCountry('${c.name}')">`+`<span class="sr-flag">${c.flag}</span>`+`<div><div class="sr-name">${c.name}</div><div class="sr-meta">${c.capital} · ${c.continent}</div></div></div>`).join('');}
if(currMatches.length){html+=`<div class="sr-section">💱 Currencies</div>`;html+=currMatches.map(c=>`<div class="sr-item" onclick="goToCurrency()">`+`<span class="sr-flag">${c.flag}</span>`+`<div><div class="sr-name">${c.name} (${c.code})</div><div class="sr-meta">${c.country} · ${c.symbol}${c.rate} per $1</div></div></div>`).join('');}
if(anMatches.length){html+=`<div class="sr-section">🦁 Animals</div>`;html+=anMatches.map(a=>`<div class="sr-item" onclick="goToAnimals()">`+`<span class="sr-flag">${a.emoji}</span>`+`<div><div class="sr-name">${a.name}</div><div class="sr-meta">📍 ${a.country}</div></div></div>`).join('');}
if(!cMatches.length&&!currMatches.length&&!anMatches.length){html=`<div class="sr-empty">No results found for "<strong>${q}</strong>"</div>`;}
el.innerHTML=html;
el.classList.add('open');
}
function closeSearch(){
document.getElementById('searchResults').classList.remove('open');
document.getElementById('globalSearch').value='';
}
function goToCountry(name){
closeSearch();
closeAllModals();
switchPanel('atlas', document.querySelectorAll('.nav-item')[0]);
setTimeout(()=>{
document.getElementById('csearch').value='';
selRegion='All';
document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active'));
document.querySelector('.filter-btn').classList.add('active');
renderList();
selectCountry(name);
setTimeout(()=>{const el=document.querySelector('.c-item.selected');if(el)el.scrollIntoView({block:'center'});},100);
},100);
}
function goToCurrency(){closeSearch();document.querySelectorAll('.nav-item')[1].click();}
function goToAnimals(){closeSearch();document.querySelectorAll('.nav-item')[2].click();}
function renderList(){
const q=(document.getElementById('csearch')||{value:''}).value.toLowerCase();
const el=document.getElementById('countryList');
if(!el)return;
const filtered=countries.filter(c=>(selRegion==='All'||c.region===selRegion)&&(c.name.toLowerCase().includes(q)||c.capital.toLowerCase().includes(q)));
document.getElementById('listCount').textContent=filtered.length;
el.innerHTML=filtered.map(c=>`<div class="c-item ${selCountry===c.name?'selected':''}" onclick="selectCountry('${c.name}')"><span class="c-flag">${c.flag}</span><div><div class="c-name">${c.name}</div><div class="c-cont">${c.continent}</div></div></div>`).join('');
}
function setRegion(r,btn){
selRegion=r;
document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active'));
btn.classList.add('active');
renderList();
}
function selectCountry(name){
const c=countries.find(x=>x.name===name);
if(!c) return;
selCountry=name;
addToHistory(name);
renderList();
document.getElementById('detailArea').innerHTML=`
  <div class="detail-hero-card">
    <div class="dhero-top">
      <span class="hero-flag">${c.flag}</span>
      <div class="hero-name">${c.name}</div>
      <div class="hero-cap">🏛️ ${c.capital} &nbsp;·&nbsp; ⏰ ${c.timezone} &nbsp;·&nbsp; 🌍 ${c.continent}</div>
      <div style="margin-top:.6rem"><span class="svc-badge">⚙️ geography-service:3001 · GET /countries/${name.toLowerCase().replace(/ /g,'-')}</span></div>
    </div>
    <div class="dstabs">
      <button class="dstab active" onclick="showDP('overview',this)">📊 Overview</button>
      <button class="dstab" onclick="showDP('details',this)">📋 Details</button>
      <button class="dstab" onclick="showDP('culture',this)">🍽️ Culture</button>
      <button class="dstab" onclick="showDP('facts',this)">✨ Fun Facts</button>
    </div>
    <div class="dbody">
      <div class="dpanel active" id="dp-overview">
        <div class="stat-row">
          <div class="stat-box"><div class="stat-val">${c.population}</div><div class="stat-lbl">Population</div></div>
          <div class="stat-box"><div class="stat-val" style="color:var(--accent2)">${c.area}</div><div class="stat-lbl">Area</div></div>
          <div class="stat-box"><div class="stat-val" style="color:var(--accent3)">${c.gdp}</div><div class="stat-lbl">GDP</div></div>
        </div>
        <div class="info-row"><span class="info-lbl">🌍 Continent</span><span class="info-val">${c.continent}</span></div>
        <div class="info-row"><span class="info-lbl">🗺️ Region</span><span class="info-val">${c.region}</span></div>
        <div class="info-row"><span class="info-lbl">🏛️ Capital</span><span class="info-val">${c.capital}</span></div>
        <div class="info-row"><span class="info-lbl">🌡️ Climate</span><span class="info-val">${c.climate}</span></div>
        <div class="info-row"><span class="info-lbl">⏰ Timezone</span><span class="info-val">${c.timezone}</span></div>
      </div>
      <div class="dpanel" id="dp-details">
        <div class="info-row"><span class="info-lbl">🗣️ Language</span><span class="info-val">${c.language}</span></div>
        <div class="info-row"><span class="info-lbl">💰 Currency</span><span class="info-val">${c.currency}</span></div>
        <div class="info-row"><span class="info-lbl">🏛️ Government</span><span class="info-val">${c.government}</span></div>
        <div class="info-row"><span class="info-lbl">🕊️ Independence</span><span class="info-val">${c.independence}</span></div>
        <div class="info-row"><span class="info-lbl">⛪ Religion</span><span class="info-val">${c.religion}</span></div>
        <div class="info-row"><span class="info-lbl">🏆 Top Sport</span><span class="info-val">${c.sport}</span></div>
        <div class="info-row"><span class="info-lbl">🏛️ Landmark</span><span class="info-val">${c.landmark}</span></div>
      </div>
      <div class="dpanel" id="dp-culture">
        <div class="info-row"><span class="info-lbl">🍽️ Famous Food</span><span class="info-val">${c.food}</span></div>
        <div class="info-row"><span class="info-lbl">🗣️ Language</span><span class="info-val">${c.language}</span></div>
        <div class="info-row"><span class="info-lbl">⛪ Religion</span><span class="info-val">${c.religion}</span></div>
        <div class="info-row"><span class="info-lbl">🏆 Top Sport</span><span class="info-val">${c.sport}</span></div>
        <div class="section-mini-title">Services Called to Render This Page</div>
        <div style="display:flex;flex-wrap:wrap;gap:.4rem">
          <span class="svc-badge" style="color:var(--accent)">🌍 geography-service</span>
          <span class="svc-badge" style="color:var(--accent2)">👥 population-service</span>
          <span class="svc-badge" style="color:var(--accent3)">💱 currency-service</span>
          <span class="svc-badge" style="color:var(--accent4)">🌡️ climate-service</span>
        </div>
      </div>
      <div class="dpanel" id="dp-facts">
        <div class="fact-box">
          <div class="fact-label">✨ Did You Know?</div>
          <div style="font-size:.87rem;line-height:1.7">${c.funfact}</div>
        </div>
        <div class="info-row"><span class="info-lbl">🏛️ Landmark</span><span class="info-val">${c.landmark}</span></div>
        <div class="info-row"><span class="info-lbl">📅 Independence</span><span class="info-val">${c.independence}</span></div>
        <div class="info-row"><span class="info-lbl">🏅 National Sport</span><span class="info-val">${c.sport}</span></div>
        <div class="info-row"><span class="info-lbl">🍽️ Traditional Food</span><span class="info-val">${c.food}</span></div>
      </div>
    </div>
</div>`;
}
function showDP(id,btn){
document.querySelectorAll('.dstab').forEach(t=>t.classList.remove('active'));
document.querySelectorAll('.dpanel').forEach(p=>p.classList.remove('active'));
btn.classList.add('active');
document.getElementById('dp-'+id).classList.add('active');
}
function renderCurrency(){
const q=(document.getElementById('currSearch')||{value:''}).value.toLowerCase();
const el=document.getElementById('currencyList');
if(!el)return;
const f=currencies.filter(c=>c.country.toLowerCase().includes(q)||c.code.toLowerCase().includes(q)||c.name.toLowerCase().includes(q));
el.innerHTML=f.map(c=>`<div class="curr-row"><div>${c.flag}</div><div style="font-weight:700;font-size:.83rem">${c.country}</div><div style="font-size:.78rem;color:var(--text2)">${c.name}</div><div class="curr-code">${c.code}</div><div class="curr-rate">${c.symbol}${c.rate.toLocaleString()} <span style="font-size:.58rem;color:var(--text2)">per $1</span></div></div>`).join('');
}
function renderAnimals(){
const el=document.getElementById('animalsGrid');
if(!el)return;
const sl={en:'🔴 Endangered',vu:'🟡 Vulnerable',lc:'🟢 Least Concern'};
el.innerHTML=animals.map(a=>`<div class="animal-card"><div style="font-size:2.3rem;margin-bottom:.5rem">${a.emoji}</div><div style="font-size:.93rem;font-weight:800;margin-bottom:.15rem">${a.name}</div><div style="font-size:.65rem;color:var(--accent);font-family:'DM Mono',monospace;margin-bottom:.45rem">📍 ${a.country}</div><div style="font-size:.77rem;color:var(--text2);line-height:1.6">${a.desc}</div><span class="status-tag st-${a.status}">${sl[a.status]}</span></div>`).join('');
}
function renderFarming(){
const el=document.getElementById('farmingGrid');
if(!el)return;
el.innerHTML=farming.map(f=>`<div class="farm-card"><div style="font-size:1.9rem;margin-bottom:.45rem">${f.emoji}</div><div style="font-size:.93rem;font-weight:800;margin-bottom:.15rem">${f.country}</div><div style="font-size:.65rem;color:var(--accent2);font-family:'DM Mono',monospace;margin-bottom:.45rem">${f.type}</div><div style="font-size:.77rem;color:var(--text2);line-height:1.6;margin-bottom:.6rem">${f.desc}</div><div class="chip-row">${f.crops.map(c=>`<span class="chip chip-g">${c}</span>`).join('')}</div></div>`).join('');
}
function renderPicnic(){
const el=document.getElementById('picnicGrid');
if(!el)return;
el.innerHTML=picnicSpots.map(p=>`<div class="picnic-card"><div class="p-hero">${p.flag} ${p.emoji}</div><div class="p-body"><div style="font-size:.93rem;font-weight:800;margin-bottom:.2rem">${p.country}</div><div style="font-size:.7rem;color:var(--accent3);font-family:'DM Mono',monospace;margin-bottom:.55rem">📍 ${p.spot}</div><div style="font-size:.77rem;color:var(--text2);line-height:1.6;margin-bottom:.65rem">${p.desc}</div><div class="chip-row">${p.tags.map(t=>`<span class="chip chip-y">${t}</span>`).join('')}</div></div></div>`).join('');
}
function renderConcepts(){
const el=document.getElementById('conceptsGrid');
if(!el||el.children.length>0)return;
el.innerHTML=concepts.map(c=>`<div class="concept-card"><div style="font-size:1.7rem;margin-bottom:.65rem">${c.icon}</div><div style="font-size:.93rem;font-weight:800;margin-bottom:.45rem">${c.title}</div><div style="font-size:.79rem;color:var(--text2);line-height:1.6">${c.desc}</div><div class="cc-eg">${c.eg}</div></div>`).join('');
}
let aiQuestions=[], aiQIdx=0, aiScore=0, aiAnswered=false;
let currentQuizMode='ai', selectedQCount=10;
function selectMode(mode){
currentQuizMode=mode;
document.getElementById('modeAI').classList.toggle('active-mode',mode==='ai');
document.getElementById('modeClassic').classList.toggle('active-mode',mode==='classic');
document.getElementById('aiSettings').style.display=mode==='ai'?'block':'none';
document.getElementById('classicSettings').style.display=mode==='classic'?'block':'none';
}
function setQCount(n,btn){
selectedQCount=n;
document.querySelectorAll('.qcount-btn').forEach(b=>b.classList.remove('active-count'));
btn.classList.add('active-count');
const ci=document.getElementById('customQCount');
if(ci)ci.value='';
}
function setCustomQCount(input){
const v=parseInt(input.value);
if(v>=1&&v<=100){
selectedQCount=v;
document.querySelectorAll('.qcount-btn').forEach(b=>b.classList.remove('active-count'));
input.style.borderColor='var(--accent2)';
} else {
input.style.borderColor='var(--accent5)';
}
}
function backToQuizMenu(){
document.getElementById('quizPlayArea').style.display='none';
document.getElementById('quizModeScreen').style.display='block';
}
async function startAIQuiz(){
const topic=document.getElementById('aiTopic').value;
const difficulty=document.getElementById('aiDifficulty').value;
const region=document.getElementById('aiRegion').value;
const count=selectedQCount;
const regionCtx=region==='world'?'worldwide':'focusing on '+region;
document.getElementById('quizModeScreen').style.display='none';
document.getElementById('quizPlayArea').style.display='block';
document.getElementById('quizModeLabel').textContent='🤖 AI Quiz · '+topic+' · '+difficulty+' · '+count+'Q';
document.getElementById('scoreDisplay').textContent='0';
document.getElementById('totalDisplay').textContent='0';
document.getElementById('quizBar').style.width='0%';
const area=document.getElementById('quizArea');
area.innerHTML=`<div class="ai-loading"><div class="ai-spinner"></div><div style="font-size:1.05rem;font-weight:800;margin-bottom:.5rem">🤖 AI is crafting your quiz…</div><div style="font-size:.82rem;color:var(--text2);margin-bottom:.3rem">Generating ${count} unique ${difficulty} questions</div><div style="font-size:.75rem;color:var(--text2);font-family:'DM Mono',monospace">Topic: ${topic} · Region: ${region}</div></div>`;
const prompt=`You are a geography quiz master for the Mega Mind Atlas app. Generate exactly ${count} multiple-choice quiz questions about world geography.\n\nSettings:\n- Topic: ${topic}\n- Difficulty: ${difficulty}\n- Region focus: ${regionCtx}\n- Each question must have exactly 4 answer options\n- Only one option is correct\n\nReturn ONLY a valid JSON array with no markdown, no explanation, no code fences — just raw JSON.\n\nFormat exactly like this:\n[{"cat":"emoji + category","q":"question text","opts":["A","B","C","D"],"ans":0,"ex":"brief fun explanation"}]\n\nThe "ans" field is the 0-based index of the correct answer in opts. Make questions varied, educational and interesting.`;
try {
const raw = await callGroq([{role:'user',content:prompt}], 4000);
    const cleaned=raw.replace(/^```json\s*/,'').replace(/^```\s*/,'').replace(/\s*```$/,'').trim();
    let parsed;
    try { parsed=JSON.parse(cleaned); }
    catch(pe){
// Try to extract JSON array from response
      const match=cleaned.match(/\[\s*\{[\s\S]*\}\s*\]/);
      if(match) parsed=JSON.parse(match[0]);
      else throw new Error('Could not parse AI response as JSON');
    }
    if(!Array.isArray(parsed)||parsed.length===0) throw new Error('AI returned invalid question format');
// Validate each question has required fields
    aiQuestions=parsed.filter(q=>q.q&&Array.isArray(q.opts)&&q.opts.length===4&&typeof q.ans==='number');
    if(aiQuestions.length===0) throw new Error('No valid questions in AI response');
    aiQIdx=0;aiScore=0;aiAnswered=false;
    showAIQ();
  } catch(err){
    console.error('AI Quiz error:',err);
area.innerHTML=`<div class="ai-loading">
<div style="font-size:2.5rem;margin-bottom:.8rem">⚠️</div>
<div style="font-size:1rem;font-weight:700;margin-bottom:.6rem">AI Quiz Error</div>
<div style="font-size:.8rem;color:var(--accent5);font-family:'DM Mono',monospace;background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.2);border-radius:10px;padding:.6rem .9rem;margin-bottom:1rem;text-align:left;">${err.message||'Unknown error'}</div>
<div style="font-size:.82rem;color:var(--text2);margin-bottom:1.2rem;line-height:1.5">Make sure the app is running inside Claude.ai where the API is available, or try the Classic Quiz which works offline.</div>
<div style="display:flex;gap:.7rem;justify-content:center;flex-wrap:wrap;">
<button onclick="backToQuizMenu()" style="background:var(--surface2);border:1px solid var(--border);border-radius:12px;color:var(--text);padding:.7rem 1.5rem;font-family:'Syne',sans-serif;font-size:.88rem;font-weight:700;cursor:pointer;">← Back</button>
<button onclick="startAIQuiz()" style="background:var(--accent);border:none;border-radius:12px;color:#fff;padding:.7rem 1.5rem;font-family:'Syne',sans-serif;font-size:.88rem;font-weight:700;cursor:pointer;">🔄 Retry</button>
<button onclick="startClassicQuiz()" style="background:var(--accent2);border:none;border-radius:12px;color:#fff;padding:.7rem 1.5rem;font-family:'Syne',sans-serif;font-size:.88rem;font-weight:700;cursor:pointer;">⚡ Classic Quiz</button>
</div>
    </div>`;
  }
}
function showAIQ(){
  const area=document.getElementById('quizArea');
  if(aiQIdx>=aiQuestions.length){
    const pct=Math.round((aiScore/aiQuestions.length)*100);
    const e=pct>=80?'🏆':pct>=60?'🎉':pct>=40?'👍':'📚';
    const m=pct>=80?'Outstanding! You are a geography genius!':pct>=60?'Great job! Really impressive.':pct>=40?'Good effort! Keep exploring.':'Keep studying — you will get there!';
    area.innerHTML=`<div class="quiz-result"><div style="font-size:3.5rem;margin-bottom:.8rem">${e}</div><div style="font-size:2.8rem;font-weight:800;color:var(--accent);margin-bottom:.4rem">${aiScore}/${aiQuestions.length}</div><div style="font-size:1.1rem;font-weight:700;margin-bottom:.3rem">${pct}% Correct</div><div style="color:var(--text2);margin-bottom:1.5rem">${m}</div><div style="display:flex;gap:.7rem;justify-content:center;flex-wrap:wrap;"><button class="q-restart" onclick="startAIQuiz()" style="background:linear-gradient(135deg,var(--accent),var(--accent4))">🤖 New AI Quiz</button><button class="q-restart" onclick="backToQuizMenu()" style="background:var(--surface2);color:var(--text);border:1px solid var(--border)">⚙️ Change Settings</button></div></div>`;
    return;
  }
  const q=aiQuestions[aiQIdx];
  document.getElementById('quizBar').style.width=Math.round((aiQIdx/aiQuestions.length)*100)+'%';
  area.innerHTML=`<div class="quiz-card"><div class="ai-q-badge">🤖 AI Generated</div><div class="quiz-cat">${q.cat} · Question ${aiQIdx+1} of ${aiQuestions.length}</div><div class="quiz-q">${q.q}</div><div class="quiz-opts">${q.opts.map((o,i)=>`<button class="quiz-opt" onclick="answerAIQ(${i})">${o}</button>`).join('')}</div><div class="quiz-fb" id="qfb"></div><button class="quiz-next-btn" id="qnext" onclick="nextAIQ()">Next Question →</button></div>`;
  aiAnswered=false;
}
function answerAIQ(idx){
  if(aiAnswered)return;
  aiAnswered=true;
  const q=aiQuestions[aiQIdx];
  document.querySelectorAll('.quiz-opt').forEach((o,i)=>{o.disabled=true;if(i===q.ans)o.classList.add('correct');else if(i===idx)o.classList.add('wrong');});
  if(idx===q.ans)aiScore++;
  document.getElementById('scoreDisplay').textContent=aiScore;
  document.getElementById('totalDisplay').textContent=aiQIdx+1;
  const fb=document.getElementById('qfb');
  fb.className='quiz-fb show '+(idx===q.ans?'correct':'wrong');
  fb.innerHTML=idx===q.ans?`✅ Correct! ${q.ex}`:`❌ Answer: <strong>${q.opts[q.ans]}</strong>. ${q.ex}`;
  document.getElementById('qnext').style.display='block';
}
function nextAIQ(){aiQIdx++;showAIQ();}
// ===== CLASSIC QUIZ =====
function startClassicQuiz(){
  document.getElementById('quizModeScreen').style.display='none';
  document.getElementById('quizPlayArea').style.display='block';
  document.getElementById('quizModeLabel').textContent='📋 Classic Quiz · 20 Questions';
  shuffled=[...quizQ].sort(()=>Math.random()-.5);
  qIdx=0;qScore=0;qAnswered=false;
  document.getElementById('scoreDisplay').textContent=0;
  document.getElementById('totalDisplay').textContent=0;
  document.getElementById('quizBar').style.width='0%';
  showQ();
}
function initQuiz(){
  document.getElementById('quizModeScreen').style.display='block';
  document.getElementById('quizPlayArea').style.display='none';
}
function showQ(){
  const area=document.getElementById('quizArea');
  if(qIdx>=shuffled.length){
    const pct=Math.round((qScore/shuffled.length)*100);
    const e=pct>=80?'🏆':pct>=60?'🎉':pct>=40?'👍':'📚';
    const m=pct>=80?'Outstanding! You really know your geography!':pct>=60?'Great job! Keep exploring.':pct>=40?'Good effort! The atlas can help.':'Keep studying!';
    area.innerHTML=`<div class="quiz-result"><div style="font-size:3.5rem;margin-bottom:.8rem">${e}</div><div style="font-size:2.8rem;font-weight:800;color:var(--accent);margin-bottom:.4rem">${qScore}/${shuffled.length}</div><div style="font-size:1.1rem;font-weight:700;margin-bottom:.3rem">${pct}% Correct</div><div style="color:var(--text2);margin-bottom:1.5rem">${m}</div><div style="display:flex;gap:.7rem;justify-content:center;flex-wrap:wrap;"><button class="q-restart" onclick="startClassicQuiz()">🔄 Play Again</button><button class="q-restart" onclick="backToQuizMenu()" style="background:var(--surface2);color:var(--text);border:1px solid var(--border)">⚙️ Menu</button></div></div>`;
    return;
  }
  const q=shuffled[qIdx];
  document.getElementById('quizBar').style.width=Math.round((qIdx/shuffled.length)*100)+'%';
  area.innerHTML=`<div class="quiz-card"><div class="quiz-cat">${q.cat} · Question ${qIdx+1} of ${shuffled.length}</div><div class="quiz-q">${q.q}</div><div class="quiz-opts">${q.opts.map((o,i)=>`<button class="quiz-opt" onclick="answerQ(${i})">${o}</button>`).join('')}</div><div class="quiz-fb" id="qfb"></div><button class="quiz-next-btn" id="qnext" onclick="nextQ()">Next Question →</button></div>`;
  qAnswered=false;
}
function answerQ(idx){
  if(qAnswered)return;
  qAnswered=true;
  const q=shuffled[qIdx];
  document.querySelectorAll('.quiz-opt').forEach((o,i)=>{o.disabled=true;if(i===q.ans)o.classList.add('correct');else if(i===idx)o.classList.add('wrong');});
  if(idx===q.ans)qScore++;
  document.getElementById('scoreDisplay').textContent=qScore;
  document.getElementById('totalDisplay').textContent=qIdx+1;
  const fb=document.getElementById('qfb');
  fb.className='quiz-fb show '+(idx===q.ans?'correct':'wrong');
  fb.innerHTML=idx===q.ans?`✅ Correct! ${q.ex}`:`❌ Answer: <strong>${q.opts[q.ans]}</strong>. ${q.ex}`;
  document.getElementById('qnext').style.display='block';
}
function nextQ(){qIdx++;showQ();}
// ===== I18N =====
const LANGS = {
  en:{code:'en',flag:'🇬🇧',label:'EN',dir:'ltr',t:{
    nav_atlas:'Atlas Explorer',nav_currency:'Currency',nav_animals:'Animals',nav_farming:'Farming',nav_picnic:'Picnic Spots',nav_quiz:'Quiz',nav_arch:'Architecture',nav_concepts:'Key Concepts',
    sec_explore:'Explore',sec_project:'Project',
    title_atlas:'🗺️ Atlas Explorer',sub_atlas:'geography-service:3001 · {n} countries loaded',
    title_currency:'💱 World Currencies',sub_currency:'currency-service:3005 · Exchange rates vs $1 USD',
    title_animals:'🦁 Animals of the World',sub_animals:'wildlife-service:3006 · Conservation status included',
    title_farming:'🌾 Agriculture Around the World',sub_farming:'agri-service:3007 · Farming traditions by country',
    title_picnic:'🧺 Famous Picnic Spots',sub_picnic:'travel-service:3008 · Best outdoor spots worldwide',
    title_quiz:'🧠 AI Quiz Master',sub_quiz:'Powered by Claude AI · Unique questions generated every time',
    title_arch:'🏗️ Microservices Architecture',sub_arch:'8 independent services powering Mega Mind Atlas',
    title_concepts:'📚 Key Concepts',sub_concepts:'The building blocks of microservices architecture',
    search_ph:'Search countries, currencies, animals, landmarks…',
    curr_search:'Search currency, country or code…',
    dark_mode:'🌙 Dark',light_mode:'☀️ Light',
    lbl_population:'Population',lbl_area:'Area',lbl_capital:'Capital',lbl_language:'Language',lbl_currency:'Currency',lbl_climate:'Climate',lbl_gdp:'GDP',lbl_timezone:'Timezone',lbl_landmark:'Landmark',lbl_funfact:'Fun Fact',lbl_food:'Food',lbl_government:'Government',lbl_independence:'Independence',lbl_religion:'Religion',lbl_sport:'Sport',
    tab_overview:'Overview',tab_details:'Details',tab_culture:'Culture',tab_facts:'Fun Facts',
    filter_all:'All',filter_asia:'Asia',filter_europe:'Europe',filter_americas:'Americas',filter_africa:'Africa',filter_oceania:'Oceania',
    curr_country:'Country',curr_name:'Currency',curr_code:'Code',curr_rate:'Rate per $1',
    ai_generate:'🤖 Generate AI Quiz',classic_start:'⚡ Start Classic Quiz',
    ai_config:'🤖 Configure Your AI Quiz',classic_title:'📋 Classic Geography Quiz',
    topic_lbl:'📚 Topic',diff_lbl:'⚡ Difficulty',count_lbl:'🔢 Number of Questions',region_lbl:'🎯 Focus Region',
    back_btn:'← Back',retry_btn:'🔄 Retry',
    score_label:'Score',
    ai_mode:'🤖 AI Generated Quiz',classic_mode:'📋 Classic Quiz',
    ai_badge:'AI Powered',classic_badge:'No API Key',
    quiz_next:'Next Question →',
    college:'',countries_badge:'195+ Countries'
  }},
  hi:{code:'hi',flag:'🇮🇳',label:'HI',dir:'ltr',t:{
    nav_atlas:'एटलस एक्सप्लोरर',nav_currency:'मुद्रा',nav_animals:'जानवर',nav_farming:'कृषि',nav_picnic:'पिकनिक स्थल',nav_quiz:'क्विज़',nav_arch:'आर्किटेक्चर',nav_concepts:'मुख्य अवधारणाएं',
    sec_explore:'अन्वेषण करें',sec_project:'प्रोजेक्ट',
    title_atlas:'🗺️ एटलस एक्सप्लोरर',sub_atlas:'geography-service:3001 · {n} देश लोड हुए',
    title_currency:'💱 विश्व मुद्राएं',sub_currency:'currency-service:3005 · $1 USD के मुकाबले विनिमय दर',
    title_animals:'🦁 विश्व के जानवर',sub_animals:'wildlife-service:3006 · संरक्षण स्थिति सहित',
    title_farming:'🌾 विश्व में कृषि',sub_farming:'agri-service:3007 · देश के अनुसार खेती परंपराएं',
    title_picnic:'🧺 प्रसिद्ध पिकनिक स्थल',sub_picnic:'travel-service:3008 · दुनिया भर के बेहतरीन आउटडोर स्थल',
    title_quiz:'🧠 AI क्विज़ मास्टर',sub_quiz:'Claude AI द्वारा संचालित · हर बार अनूठे प्रश्न',
    title_arch:'🏗️ माइक्रोसर्विसेज़ आर्किटेक्चर',sub_arch:'Mega Mind Atlas को चलाने वाली 8 स्वतंत्र सेवाएं',
    title_concepts:'📚 मुख्य अवधारणाएं',sub_concepts:'माइक्रोसर्विसेज़ आर्किटेक्चर के निर्माण खंड',
    search_ph:'देश, मुद्रा, जानवर, स्थल खोजें…',
    curr_search:'मुद्रा, देश या कोड खोजें…',
    dark_mode:'🌙 डार्क',light_mode:'☀️ लाइट',
    lbl_population:'जनसंख्या',lbl_area:'क्षेत्रफल',lbl_capital:'राजधानी',lbl_language:'भाषा',lbl_currency:'मुद्रा',lbl_climate:'जलवायु',lbl_gdp:'जीडीपी',lbl_timezone:'समय क्षेत्र',lbl_landmark:'प्रमुख स्थल',lbl_funfact:'रोचक तथ्य',lbl_food:'भोजन',lbl_government:'सरकार',lbl_independence:'स्वतंत्रता',lbl_religion:'धर्म',lbl_sport:'खेल',
    tab_overview:'अवलोकन',tab_details:'विवरण',tab_culture:'संस्कृति',tab_facts:'रोचक तथ्य',
    filter_all:'सभी',filter_asia:'एशिया',filter_europe:'यूरोप',filter_americas:'अमेरिका',filter_africa:'अफ्रीका',filter_oceania:'ओशिनिया',
    curr_country:'देश',curr_name:'मुद्रा',curr_code:'कोड',curr_rate:'$1 पर दर',
    ai_generate:'🤖 AI क्विज़ बनाएं',classic_start:'⚡ क्लासिक क्विज़ शुरू करें',
    ai_config:'🤖 अपना AI क्विज़ कॉन्फ़िगर करें',classic_title:'📋 क्लासिक जियोग्राफी क्विज़',
    topic_lbl:'📚 विषय',diff_lbl:'⚡ कठिनाई',count_lbl:'🔢 प्रश्नों की संख्या',region_lbl:'🎯 फोकस क्षेत्र',
    back_btn:'← वापस',retry_btn:'🔄 पुनः प्रयास',
    score_label:'स्कोर',
    ai_mode:'🤖 AI क्विज़',classic_mode:'📋 क्लासिक क्विज़',
    ai_badge:'AI संचालित',classic_badge:'API नहीं चाहिए',
    quiz_next:'अगला प्रश्न →',
    college:'',countries_badge:'195+ देश'
  }},
  mr:{code:'mr',flag:'🇮🇳',label:'MR',dir:'ltr',t:{
    nav_atlas:'अॅटलस एक्सप्लोरर',nav_currency:'चलन',nav_animals:'प्राणी',nav_farming:'शेती',nav_picnic:'पिकनिक स्थळे',nav_quiz:'क्विझ',nav_arch:'आर्किटेक्चर',nav_concepts:'मुख्य संकल्पना',
    sec_explore:'शोधा',sec_project:'प्रकल्प',
    title_atlas:'🗺️ अॅटलस एक्सप्लोरर',sub_atlas:'geography-service:3001 · {n} देश लोड झाले',
    title_currency:'💱 जागतिक चलने',sub_currency:'currency-service:3005 · $1 USD च्या तुलनेत विनिमय दर',
    title_animals:'🦁 जगातील प्राणी',sub_animals:'wildlife-service:3006 · संवर्धन स्थिती समाविष्ट',
    title_farming:'🌾 जगभरातील शेती',sub_farming:'agri-service:3007 · देशानुसार शेती परंपरा',
    title_picnic:'🧺 प्रसिद्ध पिकनिक स्थळे',sub_picnic:'travel-service:3008 · जगभरातील उत्तम मैदानी ठिकाणे',
    title_quiz:'🧠 AI क्विझ मास्टर',sub_quiz:'Claude AI द्वारे चालवले · दर वेळी अनन्य प्रश्न',
    title_arch:'🏗️ मायक्रोसर्व्हिसेस आर्किटेक्चर',sub_arch:'Mega Mind Atlas ला चालवणाऱ्या 8 स्वतंत्र सेवा',
    title_concepts:'📚 मुख्य संकल्पना',sub_concepts:'मायक्रोसर्व्हिसेस आर्किटेक्चरचे बिल्डिंग ब्लॉक्स',
    search_ph:'देश, चलन, प्राणी, स्थळे शोधा…',
    curr_search:'चलन, देश किंवा कोड शोधा…',
    dark_mode:'🌙 डार्क',light_mode:'☀️ लाइट',
    lbl_population:'लोकसंख्या',lbl_area:'क्षेत्रफळ',lbl_capital:'राजधानी',lbl_language:'भाषा',lbl_currency:'चलन',lbl_climate:'हवामान',lbl_gdp:'जीडीपी',lbl_timezone:'वेळ क्षेत्र',lbl_landmark:'प्रमुख स्थळ',lbl_funfact:'मनोरंजक तथ्य',lbl_food:'अन्न',lbl_government:'शासन',lbl_independence:'स्वातंत्र्य',lbl_religion:'धर्म',lbl_sport:'खेळ',
    tab_overview:'आढावा',tab_details:'तपशील',tab_culture:'संस्कृती',tab_facts:'मनोरंजक तथ्ये',
    filter_all:'सर्व',filter_asia:'आशिया',filter_europe:'युरोप',filter_americas:'अमेरिका',filter_africa:'आफ्रिका',filter_oceania:'ओशेनिया',
    curr_country:'देश',curr_name:'चलन',curr_code:'कोड',curr_rate:'$1 वर दर',
    ai_generate:'🤖 AI क्विझ तयार करा',classic_start:'⚡ क्लासिक क्विझ सुरू करा',
    ai_config:'🤖 तुमचा AI क्विझ कॉन्फिगर करा',classic_title:'📋 क्लासिक भूगोल क्विझ',
    topic_lbl:'📚 विषय',diff_lbl:'⚡ कठीणपणा',count_lbl:'🔢 प्रश्नांची संख्या',region_lbl:'🎯 लक्ष केंद्रित क्षेत्र',
    back_btn:'← मागे',retry_btn:'🔄 पुन्हा प्रयत्न',
    score_label:'गुण',
    ai_mode:'🤖 AI क्विझ',classic_mode:'📋 क्लासिक क्विझ',
    ai_badge:'AI चालित',classic_badge:'API नको',
    quiz_next:'पुढील प्रश्न →',
    college:'',countries_badge:'195+ देश'
  }},
  fr:{code:'fr',flag:'🇫🇷',label:'FR',dir:'ltr',t:{
    nav_atlas:'Explorateur Atlas',nav_currency:'Monnaies',nav_animals:'Animaux',nav_farming:'Agriculture',nav_picnic:'Pique-niques',nav_quiz:'Quiz',nav_arch:'Architecture',nav_concepts:'Concepts Clés',
    sec_explore:'Explorer',sec_project:'Projet',
    title_atlas:'🗺️ Explorateur Atlas',sub_atlas:'geography-service:3001 · {n} pays chargés',
    title_currency:'💱 Monnaies Mondiales',sub_currency:'currency-service:3005 · Taux de change vs 1 $ USD',
    title_animals:'🦁 Animaux du Monde',sub_animals:'wildlife-service:3006 · Statut de conservation inclus',
    title_farming:'🌾 Agriculture Mondiale',sub_farming:'agri-service:3007 · Traditions agricoles par pays',
    title_picnic:'🧺 Spots Pique-nique',sub_picnic:'travel-service:3008 · Meilleurs endroits en plein air',
    title_quiz:'🧠 Maître Quiz IA',sub_quiz:'Propulsé par Claude AI · Questions uniques générées',
    title_arch:'🏗️ Architecture Microservices',sub_arch:'8 services indépendants alimentant Mega Mind Atlas',
    title_concepts:'📚 Concepts Clés',sub_concepts:'Les bases de l\'architecture microservices',
    search_ph:'Rechercher pays, monnaies, animaux, sites…',
    curr_search:'Rechercher monnaie, pays ou code…',
    dark_mode:'🌙 Sombre',light_mode:'☀️ Clair',
    lbl_population:'Population',lbl_area:'Superficie',lbl_capital:'Capitale',lbl_language:'Langue',lbl_currency:'Monnaie',lbl_climate:'Climat',lbl_gdp:'PIB',lbl_timezone:'Fuseau horaire',lbl_landmark:'Monument',lbl_funfact:'Fait Amusant',lbl_food:'Cuisine',lbl_government:'Gouvernement',lbl_independence:'Indépendance',lbl_religion:'Religion',lbl_sport:'Sport',
    tab_overview:'Aperçu',tab_details:'Détails',tab_culture:'Culture',tab_facts:'Faits',
    filter_all:'Tout',filter_asia:'Asie',filter_europe:'Europe',filter_americas:'Amériques',filter_africa:'Afrique',filter_oceania:'Océanie',
    curr_country:'Pays',curr_name:'Monnaie',curr_code:'Code',curr_rate:'Taux par $1',
    ai_generate:'🤖 Générer Quiz IA',classic_start:'⚡ Quiz Classique',
    ai_config:'🤖 Configurer votre Quiz IA',classic_title:'📋 Quiz Géographie Classique',
    topic_lbl:'📚 Sujet',diff_lbl:'⚡ Difficulté',count_lbl:'🔢 Nombre de questions',region_lbl:'🎯 Région focus',
    back_btn:'← Retour',retry_btn:'🔄 Réessayer',
    score_label:'Score',
    ai_mode:'🤖 Quiz IA',classic_mode:'📋 Quiz Classique',
    ai_badge:'✨ IA Activée',classic_badge:'⚡ Sans API',
    quiz_next:'Question Suivante →',
    college:'',countries_badge:'195+ Pays'
  }},
  es:{code:'es',flag:'🇪🇸',label:'ES',dir:'ltr',t:{
    nav_atlas:'Explorador Atlas',nav_currency:'Monedas',nav_animals:'Animales',nav_farming:'Agricultura',nav_picnic:'Picnics',nav_quiz:'Quiz',nav_arch:'Arquitectura',nav_concepts:'Conceptos Clave',
    sec_explore:'Explorar',sec_project:'Proyecto',
    title_atlas:'🗺️ Explorador Atlas',sub_atlas:'geography-service:3001 · {n} países cargados',
    title_currency:'💱 Monedas Mundiales',sub_currency:'currency-service:3005 · Tasas de cambio vs $1 USD',
    title_animals:'🦁 Animales del Mundo',sub_animals:'wildlife-service:3006 · Estado de conservación incluido',
    title_farming:'🌾 Agricultura Mundial',sub_farming:'agri-service:3007 · Tradiciones agrícolas por país',
    title_picnic:'🧺 Lugares de Picnic',sub_picnic:'travel-service:3008 · Mejores lugares al aire libre',
    title_quiz:'🧠 Maestro Quiz IA',sub_quiz:'Impulsado por Claude AI · Preguntas únicas generadas',
    title_arch:'🏗️ Arquitectura Microservicios',sub_arch:'8 servicios independientes del Mega Mind Atlas',
    title_concepts:'📚 Conceptos Clave',sub_concepts:'Los bloques de construcción de microservicios',
    search_ph:'Buscar países, monedas, animales, lugares…',
    curr_search:'Buscar moneda, país o código…',
    dark_mode:'🌙 Oscuro',light_mode:'☀️ Claro',
    lbl_population:'Población',lbl_area:'Área',lbl_capital:'Capital',lbl_language:'Idioma',lbl_currency:'Moneda',lbl_climate:'Clima',lbl_gdp:'PIB',lbl_timezone:'Zona horaria',lbl_landmark:'Monumento',lbl_funfact:'Dato Curioso',lbl_food:'Comida',lbl_government:'Gobierno',lbl_independence:'Independencia',lbl_religion:'Religión',lbl_sport:'Deporte',
    tab_overview:'Resumen',tab_details:'Detalles',tab_culture:'Cultura',tab_facts:'Curiosidades',
    filter_all:'Todos',filter_asia:'Asia',filter_europe:'Europa',filter_americas:'Américas',filter_africa:'África',filter_oceania:'Oceanía',
    curr_country:'País',curr_name:'Moneda',curr_code:'Código',curr_rate:'Tasa por $1',
    ai_generate:'🤖 Generar Quiz IA',classic_start:'⚡ Quiz Clásico',
    ai_config:'🤖 Configura tu Quiz IA',classic_title:'📋 Quiz Geografía Clásico',
    topic_lbl:'📚 Tema',diff_lbl:'⚡ Dificultad',count_lbl:'🔢 Número de preguntas',region_lbl:'🎯 Región enfoque',
    back_btn:'← Atrás',retry_btn:'🔄 Reintentar',
    score_label:'Puntuación',
    ai_mode:'🤖 Quiz IA',classic_mode:'📋 Quiz Clásico',
    ai_badge:'✨ IA Activada',classic_badge:'⚡ Sin API',
    quiz_next:'Siguiente Pregunta →',
    college:'',countries_badge:'195+ Países'
  }},
  ar:{code:'ar',flag:'🇸🇦',label:'AR',dir:'rtl',t:{
    nav_atlas:'مستكشف الأطلس',nav_currency:'العملات',nav_animals:'الحيوانات',nav_farming:'الزراعة',nav_picnic:'مناطق النزهة',nav_quiz:'اختبار',nav_arch:'البنية التحتية',nav_concepts:'المفاهيم الرئيسية',
    sec_explore:'استكشاف',sec_project:'المشروع',
    title_atlas:'🗺️ مستكشف الأطلس',sub_atlas:'geography-service:3001 · تم تحميل {n} دولة',
    title_currency:'💱 عملات العالم',sub_currency:'currency-service:3005 · أسعار الصرف مقابل 1$ USD',
    title_animals:'🦁 حيوانات العالم',sub_animals:'wildlife-service:3006 · حالة الحفاظ مدرجة',
    title_farming:'🌾 الزراعة حول العالم',sub_farming:'agri-service:3007 · تقاليد الزراعة حسب الدولة',
    title_picnic:'🧺 أماكن النزهة الشهيرة',sub_picnic:'travel-service:3008 · أفضل الأماكن الخارجية',
    title_quiz:'🧠 ماجستير اختبار AI',sub_quiz:'مدعوم بـ Claude AI · أسئلة فريدة في كل مرة',
    title_arch:'🏗️ بنية الخدمات المصغرة',sub_arch:'8 خدمات مستقلة تشغّل Mega Mind Atlas',
    title_concepts:'📚 المفاهيم الرئيسية',sub_concepts:'اللبنات الأساسية لبنية الخدمات المصغرة',
    search_ph:'ابحث عن دول، عملات، حيوانات، معالم…',
    curr_search:'ابحث عن عملة أو دولة أو رمز…',
    dark_mode:'🌙 داكن',light_mode:'☀️ فاتح',
    lbl_population:'السكان',lbl_area:'المساحة',lbl_capital:'العاصمة',lbl_language:'اللغة',lbl_currency:'العملة',lbl_climate:'المناخ',lbl_gdp:'الناتج المحلي',lbl_timezone:'المنطقة الزمنية',lbl_landmark:'المعلم',lbl_funfact:'حقيقة مثيرة',lbl_food:'الطعام',lbl_government:'الحكومة',lbl_independence:'الاستقلال',lbl_religion:'الدين',lbl_sport:'الرياضة',
    tab_overview:'نظرة عامة',tab_details:'التفاصيل',tab_culture:'الثقافة',tab_facts:'حقائق',
    filter_all:'الكل',filter_asia:'آسيا',filter_europe:'أوروبا',filter_americas:'الأمريكتان',filter_africa:'أفريقيا',filter_oceania:'أوقيانوسيا',
    curr_country:'الدولة',curr_name:'العملة',curr_code:'الرمز',curr_rate:'السعر مقابل $1',
    ai_generate:'🤖 إنشاء اختبار AI',classic_start:'⚡ اختبار كلاسيكي',
    ai_config:'🤖 اضبط اختبار AI',classic_title:'📋 اختبار الجغرافيا الكلاسيكي',
    topic_lbl:'📚 الموضوع',diff_lbl:'⚡ الصعوبة',count_lbl:'🔢 عدد الأسئلة',region_lbl:'🎯 التركيز الإقليمي',
    back_btn:'→ رجوع',retry_btn:'🔄 إعادة المحاولة',
    score_label:'النتيجة',
    ai_mode:'🤖 اختبار AI',classic_mode:'📋 اختبار كلاسيكي',
    ai_badge:'✨ مدعوم بـ AI',classic_badge:'⚡ بدون API',
    quiz_next:'← السؤال التالي',
    college:'',countries_badge:'195+ دولة'
  }},
  zh:{code:'zh',flag:'🇨🇳',label:'ZH',dir:'ltr',t:{
    nav_atlas:'地图探索',nav_currency:'货币',nav_animals:'动物',nav_farming:'农业',nav_picnic:'野餐胜地',nav_quiz:'测验',nav_arch:'架构',nav_concepts:'核心概念',
    sec_explore:'探索',sec_project:'项目',
    title_atlas:'🗺️ 地图探索',sub_atlas:'geography-service:3001 · 已加载 {n} 个国家',
    title_currency:'💱 世界货币',sub_currency:'currency-service:3005 · 相对 $1 美元的汇率',
    title_animals:'🦁 世界动物',sub_animals:'wildlife-service:3006 · 包含保护状态',
    title_farming:'🌾 全球农业',sub_farming:'agri-service:3007 · 各国农业传统',
    title_picnic:'🧺 著名野餐胜地',sub_picnic:'travel-service:3008 · 全球最佳户外场所',
    title_quiz:'🧠 AI 测验大师',sub_quiz:'由 Claude AI 驱动 · 每次生成独特题目',
    title_arch:'🏗️ 微服务架构',sub_arch:'驱动 Mega Mind Atlas 的 8 个独立服务',
    title_concepts:'📚 核心概念',sub_concepts:'微服务架构的基本构建块',
    search_ph:'搜索国家、货币、动物、地标…',
    curr_search:'搜索货币、国家或代码…',
    dark_mode:'🌙 暗色',light_mode:'☀️ 亮色',
    lbl_population:'人口',lbl_area:'面积',lbl_capital:'首都',lbl_language:'语言',lbl_currency:'货币',lbl_climate:'气候',lbl_gdp:'GDP',lbl_timezone:'时区',lbl_landmark:'地标',lbl_funfact:'趣味事实',lbl_food:'美食',lbl_government:'政府',lbl_independence:'独立',lbl_religion:'宗教',lbl_sport:'运动',
    tab_overview:'概览',tab_details:'详情',tab_culture:'文化',tab_facts:'趣闻',
    filter_all:'全部',filter_asia:'亚洲',filter_europe:'欧洲',filter_americas:'美洲',filter_africa:'非洲',filter_oceania:'大洋洲',
    curr_country:'国家',curr_name:'货币',curr_code:'代码',curr_rate:'每$1汇率',
    ai_generate:'🤖 生成AI测验',classic_start:'⚡ 开始经典测验',
    ai_config:'🤖 配置AI测验',classic_title:'📋 经典地理测验',
    topic_lbl:'📚 主题',diff_lbl:'⚡ 难度',count_lbl:'🔢 题目数量',region_lbl:'🎯 重点地区',
    back_btn:'← 返回',retry_btn:'🔄 重试',
    score_label:'分数',
    ai_mode:'🤖 AI测验',classic_mode:'📋 经典测验',
    ai_badge:'✨ AI驱动',classic_badge:'⚡ 无需API',
    quiz_next:'下一题 →',
    college:'',countries_badge:'195+国家'
  }},
  de:{code:'de',flag:'🇩🇪',label:'DE',dir:'ltr',t:{
    nav_atlas:'Atlas-Explorer',nav_currency:'Währungen',nav_animals:'Tiere',nav_farming:'Landwirtschaft',nav_picnic:'Picknick-Spots',nav_quiz:'Quiz',nav_arch:'Architektur',nav_concepts:'Schlüsselkonzepte',
    sec_explore:'Erkunden',sec_project:'Projekt',
    title_atlas:'🗺️ Atlas-Explorer',sub_atlas:'geography-service:3001 · {n} Länder geladen',
    title_currency:'💱 Weltwährungen',sub_currency:'currency-service:3005 · Wechselkurse vs. 1 USD',
    title_animals:'🦁 Tiere der Welt',sub_animals:'wildlife-service:3006 · Erhaltungsstatus enthalten',
    title_farming:'🌾 Landwirtschaft weltweit',sub_farming:'agri-service:3007 · Landwirtschaftstraditionen nach Land',
    title_picnic:'🧺 Berühmte Picknickplätze',sub_picnic:'travel-service:3008 · Beste Outdoor-Spots weltweit',
    title_quiz:'🧠 KI-Quizmaster',sub_quiz:'Powered by Claude AI · Einzigartige Fragen jedes Mal',
    title_arch:'🏗️ Microservices-Architektur',sub_arch:'8 unabhängige Dienste für Mega Mind Atlas',
    title_concepts:'📚 Schlüsselkonzepte',sub_concepts:'Die Bausteine der Microservices-Architektur',
    search_ph:'Länder, Währungen, Tiere, Sehenswürdigkeiten suchen…',
    curr_search:'Währung, Land oder Code suchen…',
    dark_mode:'🌙 Dunkel',light_mode:'☀️ Hell',
    lbl_population:'Bevölkerung',lbl_area:'Fläche',lbl_capital:'Hauptstadt',lbl_language:'Sprache',lbl_currency:'Währung',lbl_climate:'Klima',lbl_gdp:'BIP',lbl_timezone:'Zeitzone',lbl_landmark:'Wahrzeichen',lbl_funfact:'Fun-Fakt',lbl_food:'Essen',lbl_government:'Regierung',lbl_independence:'Unabhängigkeit',lbl_religion:'Religion',lbl_sport:'Sport',
    tab_overview:'Überblick',tab_details:'Details',tab_culture:'Kultur',tab_facts:'Fun-Fakten',
    filter_all:'Alle',filter_asia:'Asien',filter_europe:'Europa',filter_americas:'Amerika',filter_africa:'Afrika',filter_oceania:'Ozeanien',
    curr_country:'Land',curr_name:'Währung',curr_code:'Code',curr_rate:'Kurs pro $1',
    ai_generate:'🤖 KI-Quiz generieren',classic_start:'⚡ Klassisches Quiz',
    ai_config:'🤖 KI-Quiz konfigurieren',classic_title:'📋 Klassisches Geografie-Quiz',
    topic_lbl:'📚 Thema',diff_lbl:'⚡ Schwierigkeit',count_lbl:'🔢 Fragenanzahl',region_lbl:'🎯 Fokusregion',
    back_btn:'← Zurück',retry_btn:'🔄 Wiederholen',
    score_label:'Punkte',
    ai_mode:'🤖 KI-Quiz',classic_mode:'📋 Klassisches Quiz',
    ai_badge:'✨ KI-Betrieben',classic_badge:'⚡ Kein API',
    quiz_next:'Nächste Frage →',
    college:'',countries_badge:'195+ Länder'
  }},
  pt:{code:'pt',flag:'🇧🇷',label:'PT',dir:'ltr',t:{
    nav_atlas:'Explorador Atlas',nav_currency:'Moedas',nav_animals:'Animais',nav_farming:'Agricultura',nav_picnic:'Piqueniques',nav_quiz:'Quiz',nav_arch:'Arquitetura',nav_concepts:'Conceitos-Chave',
    sec_explore:'Explorar',sec_project:'Projeto',
    title_atlas:'🗺️ Explorador Atlas',sub_atlas:'geography-service:3001 · {n} países carregados',
    title_currency:'💱 Moedas Mundiais',sub_currency:'currency-service:3005 · Taxas de câmbio vs $1 USD',
    title_animals:'🦁 Animais do Mundo',sub_animals:'wildlife-service:3006 · Status de conservação incluído',
    title_farming:'🌾 Agricultura Mundial',sub_farming:'agri-service:3007 · Tradições agrícolas por país',
    title_picnic:'🧺 Locais de Piquenique',sub_picnic:'travel-service:3008 · Melhores locais ao ar livre',
    title_quiz:'🧠 Mestre Quiz IA',sub_quiz:'Alimentado por Claude AI · Perguntas únicas geradas',
    title_arch:'🏗️ Arquitetura Microsserviços',sub_arch:'8 serviços independentes do Mega Mind Atlas',
    title_concepts:'📚 Conceitos-Chave',sub_concepts:'Os blocos fundamentais dos microsserviços',
    search_ph:'Pesquisar países, moedas, animais, locais…',
    curr_search:'Pesquisar moeda, país ou código…',
    dark_mode:'🌙 Escuro',light_mode:'☀️ Claro',
    lbl_population:'População',lbl_area:'Área',lbl_capital:'Capital',lbl_language:'Língua',lbl_currency:'Moeda',lbl_climate:'Clima',lbl_gdp:'PIB',lbl_timezone:'Fuso horário',lbl_landmark:'Ponto turístico',lbl_funfact:'Fato Curioso',lbl_food:'Culinária',lbl_government:'Governo',lbl_independence:'Independência',lbl_religion:'Religião',lbl_sport:'Esporte',
    tab_overview:'Visão Geral',tab_details:'Detalhes',tab_culture:'Cultura',tab_facts:'Curiosidades',
    filter_all:'Todos',filter_asia:'Ásia',filter_europe:'Europa',filter_americas:'Américas',filter_africa:'África',filter_oceania:'Oceania',
    curr_country:'País',curr_name:'Moeda',curr_code:'Código',curr_rate:'Taxa por $1',
    ai_generate:'🤖 Gerar Quiz IA',classic_start:'⚡ Quiz Clássico',
    ai_config:'🤖 Configurar seu Quiz IA',classic_title:'📋 Quiz de Geografia Clássico',
    topic_lbl:'📚 Tópico',diff_lbl:'⚡ Dificuldade',count_lbl:'🔢 Número de perguntas',region_lbl:'🎯 Foco regional',
    back_btn:'← Voltar',retry_btn:'🔄 Tentar novamente',
    score_label:'Pontuação',
    ai_mode:'🤖 Quiz IA',classic_mode:'📋 Quiz Clássico',
    ai_badge:'✨ IA Ativada',classic_badge:'⚡ Sem API',
    quiz_next:'Próxima Pergunta →',
    college:'',countries_badge:'195+ Países'
  }}
};
let currentLang = 'en';
function t(key){
  const lang = LANGS[currentLang]||LANGS.en;
  return lang.t[key] || LANGS.en.t[key] || key;
}
function toggleLangMenu(){
  document.getElementById('langMenu').classList.toggle('open');
}
function setLang(code){
  currentLang = code;
  const lang = LANGS[code];
  document.getElementById('langMenu').classList.remove('open');
  document.getElementById('langBtn').textContent = lang.flag + ' ' + lang.label;
  document.documentElement.dir = lang.dir;
  document.documentElement.lang = code;
// Mark active lang
  document.querySelectorAll('.lang-opt').forEach((b,i)=>{
    b.classList.toggle('active-lang', Object.keys(LANGS)[i]===code);
  });
// Update all data-i18n spans
  document.querySelectorAll('[data-i18n]').forEach(el=>{
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
// Update page titles and subs
  const panels = {atlas:'atlas',currency:'currency',animals:'animals',farming:'farming',picnic:'picnic',quiz:'quiz',architecture:'arch',concepts:'concepts'};
  Object.entries(panels).forEach(([panel,key])=>{
    const p = document.getElementById('panel-'+panel);
    if(!p) return;
    const titleEl = p.querySelector('.page-title');
    const subEl = p.querySelector('.page-sub');
    if(titleEl) titleEl.textContent = t('title_'+key);
    if(subEl){
      let sub = t('sub_'+key);
      if(key==='atlas') sub = sub.replace('{n}', countries.length);
      subEl.textContent = sub;
    }
  });
// Update search placeholder
  const gs = document.getElementById('globalSearch');
  if(gs) gs.placeholder = t('search_ph');
  const cs = document.getElementById('currSearch');
  if(cs) cs.placeholder = t('curr_search');
// Update theme label
  const isDark = document.body.classList.contains('light') ? false : true;
  const tl = document.getElementById('themeLabel');
  if(tl) tl.textContent = isDark ? t('dark_mode') : t('light_mode');
// Update topbar badges
  document.querySelectorAll('.badge-pill').forEach((b,i)=>{
    if(i===0 && t('college')) b.textContent = t('college');
    if(i===1) b.textContent = t('countries_badge');
  });
// Update currency table header
  const currHdr = document.querySelector('.curr-row.hdr');
  if(currHdr){
    const cells = currHdr.querySelectorAll('div');
    if(cells[1]) cells[1].textContent = t('curr_country');
    if(cells[2]) cells[2].textContent = t('curr_name');
    if(cells[3]) cells[3].textContent = t('curr_code');
    if(cells[4]) cells[4].textContent = t('curr_rate');
  }
// Re-render dynamic panels to pick up label changes
  const activePanel = document.querySelector('.panel.active');
  if(activePanel){
    const id = activePanel.id;
    if(id==='panel-atlas') renderList();
    if(id==='panel-currency') renderCurrency();
  }
// Update quiz mode screen labels if visible
  updateQuizLabels();
}
function updateQuizLabels(){
  const aiMode = document.getElementById('modeAI');
  const classicMode = document.getElementById('modeClassic');
  if(!aiMode) return;
  aiMode.querySelector('div:nth-child(2)').textContent = t('ai_mode').replace('🤖 ','');
  classicMode.querySelector('div:nth-child(2)').textContent = t('classic_mode').replace('📋 ','');
  const startAI = document.getElementById('startAIBtn');
  if(startAI) startAI.textContent = t('ai_generate');
  const aiCfgTitle = document.querySelector('#aiSettings .ai-config-title');
  if(aiCfgTitle) aiCfgTitle.textContent = t('ai_config');
}
// Close all dropdowns on outside click
document.addEventListener('click', e=>{
  if(!e.target.closest('.lang-selector-wrap')){
    const m = document.getElementById('langMenu');
    if(m) m.classList.remove('open');
  }
  if(!e.target.closest('.three-dot-wrap')){
    const m = document.getElementById('moreMenu');
    if(m) m.classList.remove('open');
  }
  if(!e.target.closest('.proj-dot-wrap')){
    const m = document.getElementById('projMenu');
    if(m) m.classList.remove('open');
  }
});
function toggleMoreMenu(){
  const m = document.getElementById('moreMenu');
  if(m) m.classList.toggle('open');
}
function closeMoreMenu(){
  const m = document.getElementById('moreMenu');
  if(m) m.classList.remove('open');
}
function goPanel(id){
// switchPanel needs a btn element to mark active — pass a dummy or find matching nav item
  const navBtn = [...document.querySelectorAll('.nav-item')].find(b=>b.getAttribute('onclick')&&b.getAttribute('onclick').includes("'"+id+"'"));
  switchPanel(id, navBtn || {classList:{add:()=>{},remove:()=>{}}});
}
function toggleProjMenu(){
  const m = document.getElementById('projMenu');
  if(m) m.classList.toggle('open');
}
function closeProjMenu(){
  const m = document.getElementById('projMenu');
  if(m) m.classList.remove('open');
}
// ===== MODAL SYSTEM =====
function openModal(id){
  document.getElementById('modalOverlay').classList.add('open');
  document.getElementById(id).classList.add('open');
  if(id==='favModal') renderFavourites();
  if(id==='historyModal') renderHistory();
  if(id==='settingsModal') updateSettingsUI();
}
function closeAllModals(){
  document.getElementById('modalOverlay').classList.remove('open');
  document.querySelectorAll('.modal').forEach(m=>m.classList.remove('open'));
}
document.addEventListener('keydown', e=>{ if(e.key==='Escape') closeAllModals(); });
// ===== FAVOURITES =====
let favourites = JSON.parse(localStorage.getItem('mma_favs')||'[]');
function toggleFavourite(countryName){
  const idx = favourites.indexOf(countryName);
  if(idx>=0){ favourites.splice(idx,1); }
  else { favourites.push(countryName); }
  localStorage.setItem('mma_favs', JSON.stringify(favourites));
  updateFavBadge();
  return idx < 0; // true = added
}
function isFavourite(name){ return favourites.includes(name); }
function updateFavBadge(){
  [document.getElementById('favCountBadge'), document.getElementById('moreNavFavBadge')].forEach(b=>{
    if(!b) return;
    if(favourites.length>0){ b.textContent=favourites.length; b.style.display='inline-flex'; }
    else { b.style.display='none'; }
  });
}
function renderFavourites(){
  const list = document.getElementById('favList');
  const empty = document.getElementById('favEmpty');
  if(!list) return;
  if(favourites.length===0){ empty.style.display='block'; list.innerHTML=''; return; }
  empty.style.display='none';
  list.innerHTML = favourites.map(name=>{
    const c = countries.find(x=>x.name===name);
    if(!c) return '';
return `<div class="fav-item" onclick="goToCountry('${name}')">
<div class="fav-flag">${c.flag}</div>
<div class="fav-info">
<div class="fav-name">${c.name}</div>
<div class="fav-meta">${c.capital} · ${c.region}</div>
</div>
<button class="fav-remove" onclick="event.stopPropagation();removeFav('${name}')" title="Remove">✕</button>
    </div>`;
  }).join('');
}
function removeFav(name){
  favourites = favourites.filter(x=>x!==name);
  localStorage.setItem('mma_favs', JSON.stringify(favourites));
  updateFavBadge();
  renderFavourites();
}
function clearFavourites(){
  favourites=[];
  localStorage.setItem('mma_favs','[]');
  updateFavBadge();
  renderFavourites();
}
// goToCountry merged into original above
// ===== HISTORY =====
let browseHistory = JSON.parse(localStorage.getItem('mma_hist')||'[]');
function addToHistory(countryName){
  browseHistory = browseHistory.filter(x=>x.name!==countryName);
  browseHistory.unshift({name:countryName, time: Date.now()});
  if(browseHistory.length>50) browseHistory = browseHistory.slice(0,50);
  localStorage.setItem('mma_hist', JSON.stringify(browseHistory));
}
function renderHistory(){
  const list = document.getElementById('histList');
  const empty = document.getElementById('histEmpty');
  if(!list) return;
  if(browseHistory.length===0){ empty.style.display='block'; list.innerHTML=''; return; }
  empty.style.display='none';
  list.innerHTML = browseHistory.map(h=>{
    const c = countries.find(x=>x.name===h.name);
    if(!c) return '';
    const ago = timeAgo(h.time);
return `<div class="hist-item" onclick="goToCountry('${h.name}')">
<div class="hist-flag">${c.flag}</div>
<div class="hist-info">
<div class="hist-name">${c.name}</div>
<div class="hist-meta">${c.capital} · ${ago}</div>
</div>
    </div>`;
  }).join('');
}
function clearHistory(){
  browseHistory=[];
  localStorage.setItem('mma_hist','[]');
  renderHistory();
}
function timeAgo(ts){
  const s = Math.floor((Date.now()-ts)/1000);
  if(s<60) return 'just now';
  if(s<3600) return Math.floor(s/60)+'m ago';
  if(s<86400) return Math.floor(s/3600)+'h ago';
  return Math.floor(s/86400)+'d ago';
}
// ===== SETTINGS =====
let appSettings = JSON.parse(localStorage.getItem('mma_settings')||'{"showFunFacts":true,"showExplanations":true,"soundEffects":false,"defaultRegion":"All"}');
function saveSetting(key,val){
  appSettings[key]=val;
  localStorage.setItem('mma_settings', JSON.stringify(appSettings));
}
function toggleSetting(key, btnId){
  appSettings[key] = !appSettings[key];
  localStorage.setItem('mma_settings', JSON.stringify(appSettings));
  const btn = document.getElementById(btnId);
  if(btn){
    btn.textContent = appSettings[key] ? 'ON' : 'OFF';
    btn.classList.toggle('active-toggle', appSettings[key]);
  }
}
function updateSettingsUI(){
  const isDark = !document.body.classList.contains('light');
  const tb = document.getElementById('themeSettingBtn');
  if(tb) tb.textContent = isDark ? '🌙 Dark' : '☀️ Light';
  const ff = document.getElementById('funFactToggle');
  if(ff){ ff.textContent=appSettings.showFunFacts?'ON':'OFF'; ff.classList.toggle('active-toggle',appSettings.showFunFacts); }
  const ex = document.getElementById('explainToggle');
  if(ex){ ex.textContent=appSettings.showExplanations?'ON':'OFF'; ex.classList.toggle('active-toggle',appSettings.showExplanations); }
  const sf = document.getElementById('soundToggle');
  if(sf){ sf.textContent=appSettings.soundEffects?'ON':'OFF'; sf.classList.toggle('active-toggle',appSettings.soundEffects); }
  const dr = document.getElementById('defaultRegionSetting');
  if(dr) dr.value = appSettings.defaultRegion||'All';
  const fs = document.getElementById('fontSizeSetting');
  if(fs && appSettings.fontSize) fs.value = appSettings.fontSize;
}
// ===== FEEDBACK =====
let feedbackType = 'bug';
let feedbackRating = 0;
function setFeedbackType(btn, type){
  feedbackType = type;
  document.querySelectorAll('.feedback-type-btn').forEach(b=>b.classList.remove('active-ftype'));
  btn.classList.add('active-ftype');
}
function setRating(n){
  feedbackRating = n;
  document.querySelectorAll('.star').forEach((s,i)=>{
    s.style.opacity = i<n ? '1' : '0.3';
  });
}
function submitFeedback(){
  const text = document.getElementById('feedbackText').value.trim();
  if(!text){ document.getElementById('feedbackText').style.borderColor='var(--accent5)'; return; }
// Store feedback locally
  const fb = JSON.parse(localStorage.getItem('mma_feedback')||'[]');
  fb.push({type:feedbackType, rating:feedbackRating, message:text, time:Date.now()});
  localStorage.setItem('mma_feedback', JSON.stringify(fb));
  document.getElementById('feedbackForm').style.display='none';
  document.getElementById('feedbackSuccess').style.display='block';
}
function resetFeedback(){
  document.getElementById('feedbackForm').style.display='block';
  document.getElementById('feedbackSuccess').style.display='none';
  document.getElementById('feedbackText').value='';
  setRating(0);
  document.querySelectorAll('.feedback-type-btn').forEach((b,i)=>b.classList.toggle('active-ftype',i===0));
  feedbackType='bug'; feedbackRating=0;
}
// ===== FAV BUTTON IN COUNTRY DETAIL =====
function handleFavBtn(name, btn){
  const added = toggleFavourite(name);
  btn.style.background = added ? 'rgba(251,191,36,.15)' : 'var(--surface2)';
  btn.style.borderColor = added ? '#fbbf24' : 'var(--border)';
  btn.textContent = added ? '⭐' : '☆';
  btn.title = added ? 'Remove from favourites' : 'Add to favourites';
}
// Init
updateFavBadge();
// ===== WORLD MAP DATA =====
const regionData = [
  {name:"Africa",flag:"🌍",color:"#10b981",countries:54,area:"30.3M km²",pop:"1.4B",fact:"Home to the world's longest river (Nile, 6,650km), largest desert (Sahara, 9.2M km²), and the cradle of human civilisation. Africa has 54 countries, 2,000+ languages, and the world's youngest population — 60% under 25.",highlights:["Egypt 🇪🇬","Nigeria 🇳🇬","South Africa 🇿🇦","Kenya 🇰🇪","Ethiopia 🇪🇹"],gdp:"$3.1T",density:"46/km²"},
  {name:"Asia",flag:"🌏",color:"#f59e0b",countries:49,area:"44.6M km²",pop:"4.7B",fact:"Contains 8 of the world's 10 tallest mountains, the world's two most populous countries (China & India), and produces 40% of the world's GDP. From the Arctic tundra of Siberia to the tropical rainforests of Borneo — Asia spans 6 climate zones.",highlights:["China 🇨🇳","India 🇮🇳","Japan 🇯🇵","Indonesia 🇮🇩","Saudi Arabia 🇸🇦"],gdp:"$38T",density:"105/km²"},
  {name:"Europe",flag:"🌎",color:"#3b82f6",countries:44,area:"10.5M km²",pop:"748M",fact:"The EU is the world's largest single market. Europe sparked the Industrial Revolution, produced most of Western philosophy and art, and colonised much of the world. Home to 44 countries, 24 official EU languages, and the world's highest density of UNESCO World Heritage Sites.",highlights:["Germany 🇩🇪","France 🇫🇷","Italy 🇮🇹","Spain 🇪🇸","Poland 🇵🇱"],gdp:"$23T",density:"71/km²"},
  {name:"Americas",flag:"🌎",color:"#8b5cf6",countries:35,area:"42.5M km²",pop:"1.05B",fact:"Stretches 15,000km from the Arctic to Tierra del Fuego. Contains the world's largest rainforest (Amazon, 5.5M km²), longest mountain range (Andes, 7,000km), and the world's largest river by volume (Amazon, 220,000 m³/s). North and South America together are home to 35 countries.",highlights:["USA 🇺🇸","Brazil 🇧🇷","Canada 🇨🇦","Mexico 🇲🇽","Argentina 🇦🇷"],gdp:"$35T",density:"25/km²"},
  {name:"Oceania",flag:"🌊",color:"#06b6d4",countries:14,area:"8.5M km²",pop:"43M",fact:"The smallest continental grouping, containing over 25,000 Pacific islands. Australia is the world's largest island-continent and 6th largest country. The Pacific Ocean is larger than all land on Earth combined. Papua New Guinea has the most linguistic diversity — over 850 languages.",highlights:["Australia 🇦🇺","New Zealand 🇳🇿","Papua New Guinea 🇵🇬","Fiji 🇫🇯","Samoa 🇼🇸"],gdp:"$1.9T",density:"5/km²"},
];
const worldStatsList = [
  {val:"8.1B",lbl:"World Population"},
  {val:"195",lbl:"Countries"},
  {val:"7,139",lbl:"Languages"},
  {val:"24",lbl:"Time Zones"},
  {val:"5",lbl:"Oceans"},
  {val:"7",lbl:"Continents"},
  {val:"326M",lbl:"Cubic Miles of Water"},
  {val:"8.7M",lbl:"Animal Species"},
];
function renderWorldMap(){
  const el = document.getElementById('mapRegionCards');
  if(!el||el.children.length>0) return;
el.innerHTML = regionData.map(r=>`
<div class="region-map-card" onclick="filterAtlasByRegion('${r.name}')" style="border-color:${r.color}20;">
<div style="display:flex;align-items:center;gap:.7rem;margin-bottom:.7rem;">
<div style="font-size:2rem">${r.flag}</div>
<div>
<div style="font-size:.95rem;font-weight:800">${r.name}</div>
<div style="font-size:.7rem;color:var(--text2)">${r.countries} countries · Pop: ${r.pop}</div>
</div>
<div style="margin-left:auto;background:${r.color}18;border:1px solid ${r.color}40;border-radius:8px;padding:.25rem .6rem;font-size:.68rem;font-weight:700;color:${r.color}">${r.area}</div>
</div>
<div style="font-size:.76rem;color:var(--text2);line-height:1.5;margin-bottom:.7rem">${r.fact}</div>
<div style="display:flex;gap:.4rem;flex-wrap:wrap">${r.highlights.map(h=>`<span style="background:var(--surface2);border:1px solid var(--border);border-radius:20px;padding:.15rem .55rem;font-size:.68rem;font-weight:600">${h}</span>`).join('')}</div>
    </div>`).join('');
  const ws = document.getElementById('worldStats');
  if(ws) ws.innerHTML = worldStatsList.map(s=>`<div class="stat-box"><div class="stat-box-val">${s.val}</div><div class="stat-box-lbl">${s.lbl}</div></div>`).join('');
}
function filterAtlasByRegion(region){
  switchPanel('atlas', document.querySelectorAll('.nav-item')[0]);
  setTimeout(()=>{
    const btn = [...document.querySelectorAll('.filter-btn')].find(b=>b.textContent.trim()===region||b.getAttribute('data-region')===region);
    if(btn) btn.click();
  }, 150);
}
// ===== TODAY'S FACTS DATA =====
const todaysFacts = [
  {num:"Fact 01",text:"Every second, 4.4 babies are born and 1.8 people die worldwide.",context:"The world population grows by about 2.6 people every second — roughly 81 million new people per year, equal to adding the entire population of Germany annually."},
  {num:"Fact 02",text:"The Earth is 4.54 billion years old — and it has been raining for 3.8 billion years.",context:"The first raindrops fell on Earth around 700 million years after the planet formed, as the surface cooled enough for liquid water to exist."},
  {num:"Fact 03",text:"Roughly 8 million tonnes of plastic enter the ocean every single year.",context:"That is equivalent to dumping a garbage truck full of plastic into the ocean every minute. By 2050, there could be more plastic in the ocean than fish by weight."},
  {num:"Fact 04",text:"There are more stars in the observable universe than grains of sand on all Earth's beaches.",context:"Estimates suggest there are 10²⁴ stars — a 1 followed by 24 zeros — compared to roughly 7.5×10¹⁸ grains of sand on every beach and desert on Earth."},
  {num:"Fact 05",text:"Antarctica is technically a desert — the driest, coldest and windiest continent on Earth.",context:"With an average annual precipitation of just 166mm, Antarctica is drier than the Sahara. Yet it holds 70% of the world's fresh water in its ice sheets."},
  {num:"Fact 06",text:"The Great Wall of China is NOT visible from space with the naked eye.",context:"This is a persistent myth. The wall is only 9m wide — far too narrow to see from orbit. Astronauts have confirmed this repeatedly. The myth likely originated from a 1932 Ripley's Believe It or Not entry."},
  {num:"Fact 07",text:"Norway once knighted a penguin. Sir Nils Olav III is a brigadier in the Norwegian Army.",context:"The king penguin at Edinburgh Zoo has been an honorary mascot of the Norwegian King's Guard since 1972 and was knighted in 2008. He has been promoted multiple times."},
  {num:"Fact 08",text:"The Sahara Desert was green and lush just 6,000 years ago.",context:"During the African Humid Period, monsoons extended into North Africa creating lakes, rivers and savanna. Hippos and crocodiles lived where the Sahara is now."},
  {num:"Fact 09",text:"A day on Venus is longer than a year on Venus.",context:"Venus takes 243 Earth days to rotate once on its axis, but only 225 Earth days to orbit the Sun. It also spins backwards compared to most planets."},
  {num:"Fact 10",text:"There are more possible chess games than atoms in the observable universe.",context:"The number of possible chess games is approximately 10¹²⁰ (the Shannon number), while atoms in the entire observable universe total around 10⁸⁰."},
  {num:"Fact 11",text:"Cleopatra lived closer in time to the Moon landing than to the building of the Great Pyramids.",context:"The Pyramids were built around 2560 BC. Cleopatra was born 69 BC — 2,491 years after the pyramids. The Moon landing was 1969 AD — only 2,038 years after Cleopatra."},
  {num:"Fact 12",text:"Honey never spoils — edible honey 3,000 years old has been found in Egyptian tombs.",context:"Honey's low moisture content, acidic pH, and naturally occurring hydrogen peroxide make it permanently antimicrobial. Archaeologists have tasted ancient honey and survived."},
  {num:"Fact 13",text:"Oxford University is older than the Aztec Empire.",context:"Teaching at Oxford began around 1096–1167 AD. The Aztec Empire was founded in 1428 AD — making Oxford over 250 years older than the entire Aztec civilisation."},
  {num:"Fact 14",text:"There are more trees on Earth than stars in the Milky Way galaxy.",context:"Earth has approximately 3 trillion trees. The Milky Way contains an estimated 200–400 billion stars. Trees win by a factor of roughly 10 to 1."},
  {num:"Fact 15",text:"The ocean produces over 50% of the world's oxygen — more than all the world's forests combined.",context:"Marine phytoplankton, particularly cyanobacteria and algae, generate over half of Earth's oxygen through photosynthesis. The Amazon produces about 6%."},
  {num:"Fact 16",text:"Russia is so wide it spans 11 time zones — more than any other country.",context:"From Kaliningrad on the Baltic Sea to the Chukchi Peninsula near Alaska, Russia covers 9,000km east to west. When it's 6am in Moscow, it's already 3pm in eastern Russia."},
  {num:"Fact 17",text:"A cloud can weigh over a million pounds despite appearing light and fluffy.",context:"A typical cumulus cloud contains about 500,000 kg of water droplets. They float because the droplets are so small (0.01mm) that air resistance supports them against gravity."},
  {num:"Fact 18",text:"The human body contains enough iron to make a 3-inch nail.",context:"An average adult body contains about 4 grams of iron, mostly in haemoglobin in red blood cells. A standard 3-inch nail weighs approximately 4 grams."},
  {num:"Fact 19",text:"Bananas are technically berries, but strawberries are not.",context:"Botanically, a berry comes from a single flower with one ovary. Bananas, avocados and kiwis are berries. Strawberries develop from multiple ovaries of one flower — making them aggregate fruits."},
  {num:"Fact 20",text:"The longest place name in the world has 85 letters.",context:"Taumatawhakatangi-hangakoauauotamatea-turipukakapikimaunga-horonukupokai-whenua-kitanatahu — a hill in New Zealand. Its full Māori name describes the place where Tamatea played his flute."},
  {num:"Fact 21",text:"Nintendo was founded in 1889 — as a playing card company.",context:"Fusajiro Yamauchi founded Nintendo Koppai in Kyoto to make handmade hanafuda playing cards. It did not enter the video game industry until the 1970s — nearly 90 years later."},
  {num:"Fact 22",text:"The shortest war in history lasted just 38–45 minutes.",context:"The Anglo-Zanzibar War was fought on 27 August 1896. The British Royal Navy bombarded the Sultan's palace and Zanzibar surrendered in under an hour. Zanzibar's casualties: ~500. British: 1 wounded."},
  {num:"Fact 23",text:"Hot water can freeze faster than cold water under certain conditions.",context:"Known as the Mpemba Effect, first documented in 1963 by a Tanzanian student Erasto Mpemba. Despite decades of study, scientists still debate the exact mechanism behind this counterintuitive phenomenon."},
  {num:"Fact 24",text:"There are more microorganisms in one teaspoon of soil than people on Earth.",context:"A teaspoon of healthy soil contains up to 1 billion bacteria, several yards of fungal filaments, and thousands of protozoa and nematodes — vastly outnumbering Earth's 8 billion humans."},
  {num:"Fact 25",text:"The Eiffel Tower grows taller in summer.",context:"Made of iron, the Eiffel Tower expands when heated and contracts when cooled. In summer, the tower can grow up to 15cm taller than in winter due to thermal expansion of the metal."},
  {num:"Fact 26",text:"Saudi Arabia imports sand from Australia.",context:"While Saudi Arabia is covered in desert sand, its sand is too smooth and round for construction use. Australia exports angular, coarse sand ideal for concrete. The UAE imports 14 million tonnes of sand annually."},
  {num:"Fact 27",text:"Crows can recognise and remember human faces — and hold grudges for years.",context:"Research at the University of Washington showed crows wearing masks were scolded by wild crows for years. They pass this 'dangerous face' information to their offspring, who had never seen the person."},
  {num:"Fact 28",text:"The world's quietest room is in Minnesota, USA — 9.4 decibels below the threshold of human hearing.",context:"Microsoft's anechoic chamber in Redmond has a background noise level of -20.6 dBA. Most people cannot stay inside for more than 45 minutes — the total silence is deeply disorienting."},
  {num:"Fact 29",text:"Humans share 60% of their DNA with a banana.",context:"Both humans and bananas use many of the same genes for basic cellular functions. Humans share 98.8% DNA with chimpanzees, 90% with cats, 85% with mice, and 31% with yeast."},
  {num:"Fact 30",text:"The first photograph ever taken required an 8-hour exposure time.",context:"Joseph Nicéphore Niépce took the oldest surviving photograph in 1826 or 1827 from his upstairs window in Burgundy. Today's digital cameras capture images in 1/8000th of a second."},
];
function renderDailyFacts(){
  const el = document.getElementById('factsGrid');
  if(!el||el.children.length>0) return;
el.innerHTML = todaysFacts.map((f,i)=>`
<div class="fact-card clickable-card" onclick="openFact(${i})">
<div class="fact-num">${f.num}</div>
<div class="fact-text">${f.text}</div>
<div class="card-preview-text">${f.context}</div>
<div class="card-tap-hint">Tap to read more</div>
    </div>`).join('');
}
// ===== LANDMARKS DATA =====
const landmarksData = [
  {emoji:"🗼",name:"Eiffel Tower",location:"Paris, France",continent:"Europe",era:"1889",desc:"Built by Gustave Eiffel for the 1889 World's Fair, this 330m iron lattice tower was initially criticised as an eyesore. It stood as the world's tallest structure for 41 years and now receives 7 million visitors annually — making it the most visited paid monument on Earth.",tag:"Modern"},
  {emoji:"🏛️",name:"Colosseum",location:"Rome, Italy",continent:"Europe",era:"70–80 AD",desc:"The largest ancient amphitheatre ever built, capable of holding 50,000–80,000 spectators. Construction began under Emperor Vespasian and was completed under Titus. Over 400 years it hosted gladiatorial combat, animal hunts, executions and even mock sea battles (naumachia).",tag:"Ancient"},
  {emoji:"🗽",name:"Statue of Liberty",location:"New York, USA",continent:"Americas",era:"1886",desc:"A gift of friendship from France to the USA, designed by sculptor Frédéric Auguste Bartholdi with an iron framework by Gustave Eiffel. Lady Liberty stands 93m including the pedestal. Her crown has 7 spikes representing the 7 oceans and 7 continents.",tag:"Modern"},
  {emoji:"🏯",name:"Great Wall of China",location:"Northern China",continent:"Asia",era:"7th century BC",desc:"Stretching over 21,196km across northern China, the wall was built and rebuilt across multiple dynasties over 2,000 years. The most famous Ming Dynasty sections (1368–1644) used over 1 billion bricks. It required hundreds of thousands of workers and soldiers to construct.",tag:"Ancient"},
  {emoji:"🕌",name:"Taj Mahal",location:"Agra, India",continent:"Asia",era:"1632–1653",desc:"Emperor Shah Jahan commissioned this white marble mausoleum for his beloved wife Mumtaz Mahal who died in childbirth. 20,000 artisans and workers laboured for 21 years. The marble changes colour throughout the day — pinkish at dawn, white at noon, golden at sunset. UNESCO World Heritage Site.",tag:"Historic"},
  {emoji:"⛩️",name:"Fushimi Inari Shrine",location:"Kyoto, Japan",continent:"Asia",era:"711 AD",desc:"Dedicated to Inari, the Shinto god of rice and prosperity, this shrine is famous for its thousands of vermilion torii gates winding 4km up Mount Inari. Each gate is donated by a Japanese business and inscribed with the donor's name. The shrine attracts 3 million visitors annually.",tag:"Ancient"},
  {emoji:"🏟️",name:"Machu Picchu",location:"Cusco Region, Peru",continent:"Americas",era:"1450 AD",desc:"The magnificent Inca citadel sits at 2,430m in the Andes, built around 1450 and abandoned just 100 years later, likely due to smallpox. It was never found by Spanish conquistadors and remained unknown to the outside world until American explorer Hiram Bingham rediscovered it in 1911.",tag:"Ancient"},
  {emoji:"🕍",name:"Angkor Wat",location:"Siem Reap, Cambodia",continent:"Asia",era:"12th century",desc:"The world's largest religious monument covers 162.6 hectares — more than Manhattan's Central Park. Built by Khmer King Suryavarman II between 1113–1150 AD as a Hindu temple dedicated to Vishnu, it was later converted to Buddhism. The face towers of the Bayon temple feature 216 giant stone faces.",tag:"Ancient"},
  {emoji:"🏔️",name:"Mount Everest",location:"Nepal/China border",continent:"Asia",era:"Natural",desc:"At 8,848.86m above sea level, Everest is Earth's highest mountain measured from sea level. First summited by Sir Edmund Hillary and Tenzing Norgay on 29 May 1953. Over 6,000 people have since reached the summit, but 300+ have died attempting it. About 300 people summit each year, mostly in May.",tag:"Natural"},
  {emoji:"🌋",name:"Mount Fuji",location:"Honshu, Japan",continent:"Asia",era:"Natural",desc:"Japan's iconic sacred stratovolcano stands 3,776m and last erupted in 1707–1708 in the Hōei eruption, which deposited ash on Edo (now Tokyo). The mountain is sacred in Shinto and Buddhist traditions. Over 200,000 people climb it each summer season. It features in more than 1,000 years of Japanese art.",tag:"Natural"},
  {emoji:"🏖️",name:"Great Barrier Reef",location:"Queensland, Australia",continent:"Oceania",era:"Natural",desc:"The world's largest coral reef system stretches 2,300km and covers 344,000 km². It is the only living structure visible from space and home to 1,500 species of fish, 4,000 types of mollusc, 240 species of birds and 6 species of sea turtle. It has declined by 50% since 1995 due to climate change.",tag:"Natural"},
  {emoji:"🏜️",name:"Petra",location:"Jordan",continent:"Asia",era:"4th century BC",desc:"The Nabataean city of Petra was carved directly into rose-red sandstone cliffs in southern Jordan. At its peak, 30,000 people lived here. The Treasury (Al-Khazneh) — not actually a treasury but a royal tomb — was carved in the 1st century BC. Petra was lost to the Western world until 1812.",tag:"Ancient"},
  {emoji:"🗿",name:"Easter Island Moai",location:"Rapa Nui, Chile",continent:"Americas",era:"1250–1500 AD",desc:"The 887 monolithic human statues were carved by the Rapa Nui people from volcanic tuff. The largest stands 10m tall and weighs 82 tonnes. Most face inland, watching over their communities. How they were moved up to 18km across the island remains debated — some researchers believe they were 'walked' upright.",tag:"Ancient"},
  {emoji:"🕋",name:"Grand Mosque of Mecca",location:"Mecca, Saudi Arabia",continent:"Asia",era:"7th century",desc:"The holiest site in Islam surrounds the Kaaba, considered by Muslims to be the House of God. The mosque covers 356,800 m² and during the Hajj pilgrimage can hold up to 4 million worshippers simultaneously — the largest human gathering on Earth. Non-Muslims are prohibited from entering Mecca.",tag:"Religious"},
  {emoji:"🎡",name:"Sagrada Família",location:"Barcelona, Spain",continent:"Europe",era:"1882–present",desc:"Antoni Gaudí's breathtaking basilica has been under construction for over 140 years. Gaudí himself supervised it for 43 years before his death in 1926. When completed (projected 2026), it will be the world's tallest church at 172m. It attracts 4.5 million visitors annually despite being unfinished.",tag:"Modern"},
  {emoji:"⚱️",name:"Acropolis of Athens",location:"Athens, Greece",continent:"Europe",era:"447–432 BC",desc:"The Parthenon was built under the leadership of Athenian statesman Pericles during the height of Athenian democracy. Its 46 outer columns and the 92 sculpted metopes took 15 years to complete. The architects Ictinus and Callicrates incorporated subtle curves — no perfectly straight lines exist — to create an optically perfect building.",tag:"Ancient"},
  {emoji:"🌁",name:"Golden Gate Bridge",location:"San Francisco, USA",continent:"Americas",era:"1937",desc:"This iconic suspension bridge spans 2.7km across the Golden Gate strait. Its 227m towers were the tallest bridge structures in the world when built. The distinctive International Orange colour was chosen by consulting architect Irving Morrow to enhance visibility in San Francisco's notorious fog.",tag:"Modern"},
  {emoji:"🏰",name:"Neuschwanstein Castle",location:"Bavaria, Germany",continent:"Europe",era:"1869",desc:"King Ludwig II of Bavaria commissioned this fairy-tale castle as a personal retreat, inspired by the operas of Richard Wagner. It directly inspired Walt Disney's Sleeping Beauty castle. Despite spending 17 years building it, Ludwig only lived there for 172 days before being deposed and found dead in 1886.",tag:"Historic"},
  {emoji:"🌊",name:"Victoria Falls",location:"Zambia/Zimbabwe border",continent:"Africa",era:"Natural",desc:"Known as Mosi-oa-Tunya (The Smoke That Thunders), Victoria Falls is the world's largest sheet of falling water — 1,708m wide and 108m tall. The spray and mist can be seen 50km away and creates a permanent rainbow visible from the Zambian side. David Livingstone was the first European to see it in 1855.",tag:"Natural"},
  {emoji:"🗺️",name:"Stonehenge",location:"Wiltshire, England",continent:"Europe",era:"3000–1500 BC",desc:"These massive sandstone sarsens, each weighing up to 25 tonnes, were transported from Marlborough Downs 40km away. The bluestones came from Wales, 250km distant. Construction occurred in phases over 1,500 years. Its precise purpose remains debated — astronomical calendar, burial site, healing centre, or all three.",tag:"Ancient"},
  {emoji:"🏞️",name:"Grand Canyon",location:"Arizona, USA",continent:"Americas",era:"Natural",desc:"Carved over 5–6 million years by the Colorado River, the Grand Canyon is 446km long, up to 29km wide and 1,857m deep. Its layered rock bands expose nearly 2 billion years of Earth's geological history. The canyon receives 6 million visitors annually and is home to 91 mammal species.",tag:"Natural"},
  {emoji:"🌉",name:"Sydney Opera House",location:"Sydney, Australia",continent:"Oceania",era:"1973",desc:"Danish architect Jørn Utzon's masterpiece took 14 years to build and cost 102 million AUD — 14 times over budget. Its distinctive shell-like roof structure was revolutionary in engineering. Utzon never returned to see the completed building after resigning in 1966 due to disputes. UNESCO World Heritage Site since 2007.",tag:"Modern"},
  {emoji:"🏰",name:"Alhambra Palace",location:"Granada, Spain",continent:"Europe",era:"1238–1358",desc:"This Moorish palace complex in Andalusia is considered the finest example of Islamic architecture in the Western world. Its 14th-century Nasrid palaces feature intricate geometric tilework, muqarnas vaulting, and the famous Court of Lions with its 124 marble columns. It is Spain's most visited monument.",tag:"Historic"},
  {emoji:"🌺",name:"Borobudur",location:"Java, Indonesia",continent:"Asia",era:"8th–9th century",desc:"The world's largest Buddhist temple contains 504 Buddha statues and 2,672 relief panels. Built by the Sailendra Dynasty and abandoned around 1100 AD, it was rediscovered in 1814 overgrown by jungle. It took 40 years and 220 million USD to restore. Each year 3.5 million visitors climb its 6 rectangular and 3 circular terraces.",tag:"Ancient"},
  {emoji:"🏔️",name:"Machu Picchu — Huayna Picchu",location:"Peru",continent:"Americas",era:"1450 AD",desc:"The steep mountain peak looming above Machu Picchu holds a smaller Inca temple at its 2,693m summit. Only 400 visitors per day are allowed to climb it. The views of the main citadel below are considered among the most dramatic in the world.",tag:"Natural"},
  {emoji:"🕌",name:"Blue Mosque",location:"Istanbul, Turkey",continent:"Asia",era:"1609–1616",desc:"The Sultan Ahmed Mosque features six minarets — controversial at the time as only the mosque in Mecca had six. Its interior is lined with more than 20,000 hand-painted Iznik tiles in shades of blue, giving the mosque its popular name. It is still an active mosque, closed to tourists during prayer times.",tag:"Religious"},
  {emoji:"🏛️",name:"Chichen Itza",location:"Yucatán, Mexico",continent:"Americas",era:"600–900 AD",desc:"This Mayan city covers 4 km² and was home to 50,000 people at its peak. El Castillo pyramid (Temple of Kukulcán) has 365 steps — one for each day of the year. During the spring and autumn equinoxes, the setting sun creates a shadow that resembles a serpent descending the pyramid's staircase.",tag:"Ancient"},
  {emoji:"🌁",name:"Millau Viaduct",location:"Aveyron, France",continent:"Europe",era:"2004",desc:"The world's tallest road bridge stands 343m above the Tarn valley — taller than the Eiffel Tower. Designed by Lord Norman Foster, its 7 pylons span 2.46km and carry the A75 autoroute. On some winter mornings, the bridge sits above the clouds with only the pylons visible.",tag:"Modern"},
  {emoji:"⛪",name:"St. Peter's Basilica",location:"Vatican City",continent:"Europe",era:"1506–1626",desc:"The world's largest church covers 21,095 m² and can hold 60,000 people. Michelangelo, Raphael, Bramante and Bernini all contributed to its design. The 136m dome, designed by Michelangelo, remained the world's tallest dome for over 300 years. Below the church lie the tombs of 91 popes.",tag:"Religious"},
  {emoji:"🌊",name:"Niagara Falls",location:"USA/Canada border",continent:"Americas",era:"Natural",desc:"Over 3,000 tonnes of water flow over Niagara Falls every second — more than any other waterfall in North America by volume. The falls have retreated 11km upstream over 12,000 years. In the 1800s, daredevils crossed by tightrope and went over in barrels. The falls are shared by the USA and Canada.",tag:"Natural"},
  {emoji:"🏛️",name:"Pantheon",location:"Rome, Italy",continent:"Europe",era:"125 AD",desc:"Built by Emperor Hadrian, the Pantheon's unreinforced concrete dome spans 43.3m — a record that stood for 1,300 years until Florence Cathedral in 1436. An oculus (open hole) 8.7m wide at the top is the only light source. When it rains, the water falls to the ancient drain below.",tag:"Ancient"},
];
let landmarkFilter = 'All';
function renderLandmarks(){
  const filters = document.getElementById('landmarkFilters');
  if(filters&&!filters.children.length){
    const cats = ['All','Ancient','Natural','Modern','Historic','Religious'];
    filters.innerHTML = cats.map(c=>`<button class="filter-chip${c==='All'?' active-chip':''}" onclick="filterLandmarks('${c}',this)">${c}</button>`).join('');
  }
  const grid = document.getElementById('landmarksGrid');
  if(!grid) return;
  const filtered = landmarkFilter==='All' ? landmarksData : landmarksData.filter(l=>l.tag===landmarkFilter);
  grid.innerHTML = filtered.map((l,i)=>{
    const realIdx = landmarksData.indexOf(l);
return `<div class="landmark-card clickable-card" onclick="openLandmark(${realIdx})">
<div class="landmark-emoji">${l.emoji}</div>
<div class="landmark-body">
<div style="font-size:.62rem;font-weight:700;color:var(--accent2);margin-bottom:.2rem;font-family:'DM Mono',monospace;">${l.tag} · ${l.era}</div>
<div class="landmark-name">${l.name}</div>
<div class="landmark-loc">📍 ${l.location}</div>
<div class="card-preview-text">${l.desc}</div>
<div class="card-tap-hint">Tap for full history</div>
</div>
    </div>`;}).join('');
}
function filterLandmarks(cat,btn){
  landmarkFilter=cat;
  document.querySelectorAll('#landmarkFilters .filter-chip').forEach(b=>b.classList.remove('active-chip'));
  btn.classList.add('active-chip');
  renderLandmarks();
}
const cultureByCountry = {
  Asia: {
    "India": {flag:"🇮🇳", festivals:[
      {icon:"🪔",name:"Diwali – Festival of Lights",month:"October – November",tags:["Hindu","5 Days","Nationwide","UNESCO"],
       detail:"<p>Diwali, derived from the Sanskrit word <em>Deepavali</em> meaning 'row of lamps,' is India's most celebrated festival and one of the grandest spectacles on Earth. Observed over five days across the Hindu lunar calendar month of Kartik, it marks the return of Lord Rama to Ayodhya after 14 years of exile and his victory over the demon king Ravana — a timeless symbol of good triumphing over evil, light conquering darkness, and wisdom defeating ignorance.</p><p>Preparations begin weeks in advance. Homes are scrubbed clean, as it is believed that Goddess Lakshmi — the deity of wealth and prosperity — only enters homes that are tidy and welcoming. Doorways and courtyards are decorated with <em>rangoli</em>, intricate geometric patterns made from coloured powder, flower petals, rice flour, or sand. Clay oil lamps called <em>diyas</em> are lit by the thousands — along windowsills, balconies, rooftops, and temple steps — turning entire cities into shimmering seas of golden light.</p><p>The festival varies beautifully by region. In North India, it centres on the Rama narrative with large community fairs, fireworks, and the purchase of gold jewellery. In West Bengal, the third day honours the goddess Kali in her fierce form. In South India, particularly Tamil Nadu, it commemorates Lord Krishna's defeat of the demon Narakasura — celebrated with pre-dawn oil baths and new clothes before sunrise. In Gujarat, businessmen open new account books (<em>chopda puja</em>) after elaborate prayers, as the new financial year begins on Diwali.</p><p>The culinary traditions are extraordinary. Sweets (<em>mithai</em>) are gifted and exchanged in ornate boxes — from <em>kaju katli</em> (cashew fudge) to <em>gulab jamun</em>, <em>barfi</em>, and <em>ladoo</em>. Savoury snacks like <em>chakli</em> and <em>mathri</em> are homemade in large batches. Families gather over multi-course feasts, and no one leaves a neighbour's home without being fed. Beyond India, Diwali is a public holiday in Fiji, Nepal, Sri Lanka, Mauritius, Guyana, Trinidad, Singapore, and Malaysia — reflecting the Indian diaspora's deep cultural roots worldwide.</p>"},
      {icon:"🎨",name:"Holi – Festival of Colours",month:"March (Phalguna Full Moon)",tags:["Hindu","Spring","2 Days","Folk"],
       detail:"<p>Holi is perhaps the most exuberant and visually spectacular festival on Earth — a two-day explosion of colour, music, water, and communal joy that heralds the arrival of spring across India and Nepal. Rooted in Hindu mythology, Holi carries the story of the demon king Hiranyakashipu, his devout son Prahlad, and the wicked demoness Holika — whose burning on a pyre gives the festival's eve its name, <em>Holika Dahan</em>.</p><p>On the night before the main day, communities gather around bonfires representing Holika's defeat. Wood, dried leaves, and effigies are stacked in public squares. Priests perform rituals, and people circle the fire, praying for protection. Children stay up late, singing folk songs and beating drums around the blaze.</p><p>The main day — <em>Dhulandi</em> — begins at sunrise. Armed with <em>pichkaris</em> (water guns), buckets of coloured water, and fistfuls of <em>gulal</em> (coloured powder), people pour into the streets with joyful abandon. Social hierarchies dissolve — rich and poor, old and young smear colour on each other's faces and drench each other with water. Special <em>bhang thandai</em> (a drink infused with cannabis paste, milk, nuts and spices) is traditionally consumed in Uttar Pradesh and Rajasthan. The air fills with dhol drums and Bollywood music blaring from every rooftop.</p><p>Each region has its own distinctive Holi. In Vrindavan and Mathura — the mythological birthplace of Lord Krishna — celebrations last over a week, including the famous <em>Lathmar Holi</em> in Barsana, where women ritually beat men with sticks while men shield themselves, reenacting Krishna's playful visit to Radha's village. In West Bengal, Holi is called <em>Dol Jatra</em> and celebrated with garlands and songs. Originally all colours were derived from natural sources — turmeric gave yellow, neem and palash flowers gave red and orange — but today synthetic powders are common, though eco-friendly alternatives are making a strong comeback.</p>"},
      {icon:"🐘",name:"Pongal – Harvest Festival",month:"January 14–17",tags:["Tamil","Harvest","4 Days","South India"],
       detail:"<p>Pongal is Tamil Nadu's most important harvest festival, celebrated with deep reverence and communal joy over four consecutive days in mid-January. The name derives from the Tamil verb <em>pongu</em>, meaning 'to boil over' — referring to the ceremonial boiling of freshly harvested rice with milk and jaggery in a clay pot, allowed to overflow as an auspicious sign of abundance and prosperity for the year ahead.</p><p>The first day, <em>Bhogi Pongal</em>, is a day of cleansing and renewal. Old household items, worn-out clothing, and unused clutter are thrown into bonfires at dawn — a symbolic letting go of the past. The fire represents Agni, the god of fire, who purifies and transforms. Children dance around the bonfires as the fragrant smoke drifts through entire neighbourhoods.</p><p>The second and most important day, <em>Surya Pongal</em>, is a thanksgiving to the Sun God. Women draw elaborate <em>kolam</em> (geometric patterns using rice flour) on their doorsteps — intricate lotus flowers, peacocks, and geometric mandalas that can stretch several metres. The cooking pot — decorated with turmeric leaves and sugarcane — is placed in the courtyard. As the rice and milk boil over, families shout 'Pongalo Pongal!' in joyful unison. The cooked Pongal is first offered to the sun, then consumed as <em>prasad</em>.</p><p>The third day, <em>Mattu Pongal</em>, honours cows and bulls — the backbone of agricultural life. Cattle are bathed, their horns painted in vivid colours and adorned with garlands of flowers and bells. The famous <em>Jallikattu</em> — a traditional bull-taming sport — takes centre stage in villages, drawing thousands of spectators. The fourth day, <em>Kaanum Pongal</em>, is a social day for family visits, beach outings, and the exchange of sweets and gifts among relatives.</p>"},
      {icon:"🙏",name:"Navratri & Durga Puja",month:"September – October (9 nights)",tags:["Hindu","Dance","Pan-India","9 Nights"],
       detail:"<p>Navratri — meaning 'nine nights' in Sanskrit — is one of India's most spiritually powerful and celebratory festivals, observed twice a year. For nine consecutive nights, Hindus across India worship the nine forms of Goddess Durga, representing the divine feminine power that sustains the universe. The festival culminates on <em>Vijayadashami</em> or Dussehra, celebrating the goddess's triumph over the buffalo demon Mahishasura.</p><p>In Gujarat, Navratri transforms into one of the world's largest folk dance events. Millions of people — dressed in dazzling traditional <em>chaniya choli</em> and <em>kediya</em> — perform <em>Garba</em> (circular dance around a central lamp) and <em>Dandiya Raas</em> (stick dance in pairs) all night, every night for nine days. The largest Garba venues in Ahmedabad attract 50,000–80,000 dancers under a single roof — earning the Guinness World Record for the largest folk dance event.</p><p>In West Bengal, Odisha, Assam, and Bangladesh, the same nine days take the form of <em>Durga Puja</em> — a multi-day artistic and religious festival of staggering scale. Craftsmen begin months in advance constructing enormous clay-sculpted idols of Goddess Durga, 10–20 feet tall, standing atop the slain demon with her ten arms holding weapons. These idols, housed in elaborately themed <em>pandals</em> (temporary structures), are works of art drawing tourists from around the world. Kolkata alone sees over 3,000 such pandals. On the final day, the idols are carried in procession to a river and immersed in the deeply emotional farewell called <em>bisarjan</em>.</p><p>In Mysuru (Mysore), Karnataka, <em>Dasara</em> is a state festival of royal grandeur, featuring a magnificent royal procession with caparisoned elephants, brass bands, and the Mysore Palace illuminated by nearly 100,000 light bulbs. It draws 1.5 million visitors and is broadcast nationally. The diversity of Navratri across India is itself a testament to the country's extraordinary cultural plurality.</p>"},
      {icon:"🌙",name:"Eid al-Fitr",month:"First day of Shawwal (Lunar)",tags:["Islam","Prayer","Nationwide","Charity"],
       detail:"<p>Eid al-Fitr — the Festival of Breaking the Fast — is one of Islam's two major holidays, marking the joyful conclusion of Ramadan, the holy month of fasting, prayer, and reflection. Celebrated by over 200 million Muslims in India alone, and nearly 2 billion worldwide, it is a three-day public holiday that blends profound spiritual significance with communal festivity, generosity, and family reunion.</p><p>The morning of Eid begins before dawn with a ritual bath (<em>ghusl</em>) and donning of new or best clothing — typically traditional kurta-pyjama for men and ornate salwar suits or sarees for women and girls. The centrepiece of the morning is <em>Eid namaz</em> (Eid prayer), performed in open grounds, mosques, or stadiums that swell to accommodate hundreds of thousands of worshippers simultaneously. In cities like Hyderabad, Lucknow, and Delhi, the Eid prayer grounds become spectacular gatherings of orderly rows stretching as far as the eye can see.</p><p>Before the prayer, every Muslim is required to give <em>Zakat al-Fitr</em> — a mandatory charity payment equivalent to approximately 2.5 kg of staple food (or its cash equivalent) per family member, distributed to the poor so they too can celebrate. This obligation ensures that Eid's joy extends to every level of society. After prayers, the customary greeting <em>'Eid Mubarak'</em> is exchanged with embraces among family, friends, and even strangers.</p><p>The culinary heart of Eid in India is <em>sheer khurma</em> — a rich, aromatic vermicelli pudding cooked with dates, milk, sugar, saffron, and dry fruits, prepared in enormous quantities and shared with every visitor. In Hyderabad, biryani is central; in Lucknow, <em>shahi tukda</em> and <em>korma</em>; in Kerala, <em>unnakaya</em> (banana fritters) and <em>pathiri</em> (rice bread). Children receive <em>Eidi</em> — gifts of money from elders — and the day is marked by visits to extended family, communal meals, and the happiness of a community that has spent a month purifying and strengthening itself together.</p>"},
    ]},
    "Japan": {flag:"🇯🇵", festivals:[
      {icon:"🌸",name:"Hanami – Cherry Blossom Viewing",month:"March – May",tags:["Spring","Sakura","Ancient","Nature"],
       detail:"<p>Hanami — the ancient Japanese art of 'flower viewing' — is one of the world's most beloved seasonal rituals, transforming Japan into a breathtaking pink canvas every spring as millions of cherry (<em>sakura</em>) trees bloom simultaneously. For roughly two weeks each year, ordinary parks, riversides, castle grounds, and mountain paths become stages for one of humanity's most poetic celebrations of natural beauty and the passage of time.</p><p>The tradition stretches back at least 1,200 years, reportedly initiated by Emperor Saga of the Heian period in the early 9th century, who held elaborate cherry-blossom viewing parties at the Imperial Court in Kyoto. Poets wrote waka verses about the blossoms, musicians played, and sake flowed — establishing a cultural template that Japanese society has followed and enriched ever since. By the Edo period (1603–1868), hanami had spread from the aristocracy to the common people, and entire urban parks were planted with cherry trees specifically for public enjoyment.</p><p>Japan's Meteorological Corporation issues a detailed <em>Sakura Zensen</em> ('Cherry Blossom Front') forecast each February, tracking the bloom's northward progression from the subtropical islands of Kyushu to the snowy hills of Hokkaido — a journey spanning roughly two months. This forecast is treated with national seriousness and consulted by millions planning picnics and travel itineraries. Schools, companies, and families schedule gatherings around it.</p><p>The hanami picnic itself — <em>ohanami kai</em> — is both deeply social and deeply meditative. Friends and colleagues spread blue tarps under blossoming trees, sharing bento boxes, grilled chicken skewers (<em>yakitori</em>), and seasonal delicacies such as <em>sakura mochi</em> (pink rice cake wrapped in a pickled cherry leaf) and <em>hanami dango</em> (tri-coloured sweet dumplings). Beer, sake, and <em>umeshu</em> flow freely. In popular locations like Tokyo's Ueno Park (1,200 trees), revellers sometimes arrive at dawn to claim a spot. The philosophical dimension is profound: the sakura's peak blooms for barely a week before petals fall — a living metaphor for <em>mono no aware</em>, the bittersweet beauty of impermanence that lies at the heart of Japanese aesthetics.</p>"},
      {icon:"🎋",name:"Tanabata – Star Festival",month:"July 7",tags:["Shinto","Wishes","Stars","Bamboo"],
       detail:"<p>Tanabata is one of Japan's most romantically beautiful festivals, rooted in an ancient Chinese star legend that arrived in Japan through the Nara period (710–794 CE). The festival celebrates the single annual meeting of Orihime (the star Vega — goddess of weaving) and Hikoboshi (the star Altair — a cowherd), separated across the Milky Way. According to legend, the two fell so deeply in love that they neglected their celestial duties. An angry sky deity separated them, permitting reunion only on the seventh day of the seventh lunar month — but only if the sky is clear. If it rains, they must wait another year.</p><p>The most visible Tanabata tradition is writing personal wishes on small colourful paper strips called <em>tanzaku</em> and hanging them on bamboo branches alongside origami decorations — cranes, nets, purses, kimono, and streamers in five colours (green, red, yellow, white, and black), each representing a Confucian virtue. The bamboo, with its tanzaku rustling in the summer breeze, is displayed outside homes, on temple grounds, or in shopping arcades. At the festival's end, the bamboo and decorations are traditionally burned or set afloat on rivers as a means of sending wishes to the stars.</p><p>Japan's largest Tanabata celebration is the <em>Sendai Tanabata Matsuri</em> in Miyagi Prefecture, held August 6–8. Sendai's shopping arcades and main streets are transformed by over 3,000 enormous bamboo decorations, some stretching 5 to 10 metres tall, adorned with lavish streamers, origami, and seasonal flowers. The preparation takes months and involves hundreds of community groups and businesses. The festival draws over 2 million visitors over three days, and the sheer visual density of hanging colour against the late-summer sky is truly overwhelming.</p><p>In Hiratsuka (Kanagawa Prefecture), another major Tanabata festival takes place, as well as numerous smaller celebrations in every city and town. Children in schools carefully craft their tanzaku, often wishing for improved academics, good health, or happy families — carrying on a tradition that has connected generations of Japanese children to the stars for over a millennium.</p>"},
      {icon:"🥁",name:"Obon Festival",month:"August 13–16",tags:["Buddhist","Ancestral","Dance","Lanterns"],
       detail:"<p>Obon is one of Japan's most spiritually significant and emotionally resonant festivals — a multi-day Buddhist event held every August to honour the spirits of deceased ancestors, who are believed to return briefly to the world of the living. Sometimes called the 'Japanese Festival of the Dead,' Obon blends Buddhist tradition with far older animist beliefs about the spirit world, creating a festival that is simultaneously solemn and joyful, mournful and celebratory.</p><p>The festival begins on August 13 with <em>mukaebi</em> — the lighting of small welcome fires at the entrance of homes to guide ancestor spirits back. Families visit and clean graves at cemeteries, leaving fresh flowers, incense, and favourite foods of the deceased. Buddhist temples hold special memorial services, and priests chant sutras for the repose of souls. Elaborate <em>butsudan</em> (home altars) are decorated with seasonal flowers, lanterns, and offerings of fruit, sweets, and vegetables.</p><p>The centrepiece of Obon is <em>Bon Odori</em> — a communal circle dance performed in town squares, temple courtyards, and parks across Japan. Participants dress in lightweight summer <em>yukata</em> (casual cotton kimono) and dance in concentric circles around a central wooden tower called a <em>yagura</em>, from which musicians and singers perform folk songs. Each region has its own distinctive Bon Odori style — Awa Odori in Tokushima Prefecture is famous for its dynamic, high-stepping style danced to fast-paced shamisen and taiko; Gujo Odori in Gifu is known for all-night dancing lasting until dawn for 32 nights straight.</p><p>The festival concludes on August 16 with <em>okuribi</em> — the farewell fire or floating lantern ceremony. In Kyoto, the famous <em>Daimonji Gozan Okuribi</em> sees five enormous characters set alight on mountain slopes surrounding the city, visible from throughout the basin. In coastal towns, thousands of <em>toro nagashi</em> (paper lanterns with candles) are set afloat on rivers to guide spirits back — streams of golden light drifting silently in the summer darkness, one of Japan's most heart-stirring visual traditions. Obon is one of Japan's three major holiday seasons, when millions travel home to their ancestral hometowns.</p>"},
      {icon:"🎉",name:"Matsuri – Local Festival Culture",month:"Year-round (peak: summer)",tags:["Shinto","Community","Food","Fireworks"],
       detail:"<p>Japan's <em>matsuri</em> — local festivals — form one of the richest and most deeply embedded festival cultures in the world. Virtually every town and city in Japan hosts at least one annual matsuri, most rooted in Shinto traditions of honouring local kami (spirits) enshrined at the neighbourhood shrine. In total, Japan holds an estimated 100,000 festivals each year — from intimate village ceremonies of 50 people to million-visitor urban spectaculars.</p><p>At the heart of most matsuri is the <em>mikoshi</em> — a portable shrine, lavishly decorated with gold leaf, silk curtains, and phoenix ornaments, that is physically carried through the streets on the shoulders of neighbourhood men (and increasingly women) chanting <em>'Wasshoi! Wasshoi!'</em> The mikoshi carries the local deity on a procession through the community, blessing homes and businesses along the route. The physical labour of carrying the mikoshi — which can weigh several hundred kilograms — is considered an act of devotion, and participants wear traditional happi coats and headbands tied in specific knots that identify their neighbourhood association.</p><p>Matsuri food culture is itself a beloved institution. The streets surrounding the shrine are lined with <em>yatai</em> (food stalls) selling an array of festival-only specialities: <em>takoyaki</em> (octopus balls in batter), <em>yakisoba</em> (fried noodles), <em>kakigori</em> (shaved ice with syrup), <em>ringo ame</em> (candy apples), <em>ikayaki</em> (grilled squid), and <em>choco banana</em>. Children play traditional games at stalls — <em>kingyo sukui</em> (goldfish scooping with a paper net), <em>yo-yo tsuri</em> (water balloon fishing) — and young people wear yukata for the occasion.</p><p>Among the most famous are Kyoto's <em>Gion Matsuri</em> (July, featuring magnificent 25-metre-tall wooden floats called <em>yamaboko</em> paraded through ancient streets — UNESCO listed), Osaka's <em>Tenjin Matsuri</em> (July, featuring a river procession of boats with fireworks), and Tokyo's <em>Sanja Matsuri</em> at Asakusa Shrine (May, drawing 1.5 million visitors over three days with 100 mikoshi carried simultaneously). These festivals are not tourist attractions in origin — they are the living heartbeat of community identity, practiced with the same devotion today as centuries ago.</p>"},
    ]},
    "China": {flag:"🇨🇳", festivals:[
      {icon:"🐉",name:"Chinese New Year – Spring Festival",month:"January – February (Lunar)",tags:["Lunar","Family","15 Days","Worldwide"],
       detail:"<p>Chinese New Year — officially called <em>Chunjie</em> (Spring Festival) — is the world's most widely observed new year celebration, followed by an estimated 1.5 billion people across China, East and Southeast Asia, and Chinese diaspora communities on every continent. The festival spans fifteen days from the first new moon of the Chinese lunar calendar, ending with the Lantern Festival on the fifteenth day. It is the centrepiece of the most extensive annual human migration on Earth: the <em>Chunyun</em>, during which an estimated 2–3 billion trips are made across China as workers return home from cities to their ancestral villages.</p><p>Preparations begin weeks in advance with a frenzy of cleaning — every home is thoroughly scrubbed to sweep away bad luck. Windows and doors are decorated with red paper cuttings, couplets (<em>duilian</em>) carrying auspicious calligraphic poetry, and depictions of the year's zodiac animal. Red — the colour of luck and prosperity — dominates everything: lanterns, envelopes, clothing, and decorations. The colour is said to frighten away the mythical beast <em>Nian</em>, who emerges each new year to terrorise villages.</p><p>New Year's Eve is defined by the <em>reunion dinner</em> — the most important family meal of the Chinese calendar. Dishes carry symbolic meanings: whole fish (<em>yu</em>) sounds like 'surplus,' dumplings (<em>jiaozi</em>) shaped like ancient gold ingots represent wealth, and noodles signify long life. Firecrackers and fireworks explode throughout the night — China accounts for roughly 90% of global fireworks production and consumption. Red envelopes (<em>hongbao</em>) containing cash gifts are exchanged between older and younger generations as blessings of good luck.</p><p>Dragon and lion dances wind through market streets, accompanied by thunderous drums and cymbals, chasing away evil spirits. Temple fairs (<em>miao hui</em>) in Beijing and Xi'an draw crowds for traditional opera, folk art, street food, and fireworks. The Lantern Festival on Day 15 is a spectacular finale — thousands of glowing paper lanterns fill parks, riddle-guessing competitions are held, and the sweet glutinous rice soup <em>yuanxiao</em> is eaten by all. Today, digital <em>hongbao</em> sent via WeChat have become a phenomenon — in 2016 alone, 8 billion digital red envelopes were sent on New Year's Eve.</p>"},
      {icon:"🏮",name:"Mid-Autumn Festival – Moon Festival",month:"15th day of 8th Lunar Month",tags:["Harvest","Moon","Mooncakes","Family"],
       detail:"<p>The Mid-Autumn Festival, known in Chinese as <em>Zhongqiu Jie</em>, is one of China's most beloved traditional festivals — a harvest moon celebration observed for over 3,000 years and a public holiday across China, Hong Kong, Macau, Taiwan, Vietnam, Singapore, and Malaysia. Celebrated on the fifteenth day of the eighth lunar month when the full moon is at its roundest and brightest, it is fundamentally a festival of reunion, gratitude, and natural wonder.</p><p>The festival's mythology centres on <em>Chang'e</em>, the Moon Goddess. According to the most popular legend, Chang'e was the wife of the hero Hou Yi, who shot down nine of the original ten suns to save the Earth from scorching. Unable to bear ascending to heaven without her husband, Chang'e swallowed an immortality potion and floated up to the moon, where she lives forever — accompanied only by the Jade Rabbit (<em>Yu Tu</em>), who endlessly pounds the elixir of life with a mortar and pestle. Children are taught to look for the rabbit in the moon's shadow.</p><p>The festival's most iconic symbol is the <em>yuebing</em> or mooncake — a dense, rich pastry traditionally filled with lotus seed paste, red bean, or mixed nuts, containing one or two salted egg yolks representing the full moon. Mooncakes are gifted in ornate boxes exchanged between family members, business partners, and friends. Modern bakeries have expanded the tradition enormously: today's mooncakes come in snow-skin versions, chocolate, matcha, durian, and even ice cream varieties. The mid-autumn mooncake market in China is worth over 20 billion yuan annually.</p><p>Families gather on rooftops, in gardens, or riverside parks to eat mooncakes, peel and share pomelos, and gaze at the full moon together. In Hong Kong, Victoria Park transforms into a vast lantern fair. In Vietnam's <em>Tet Trung Thu</em>, children parade through streets with colourful lanterns shaped like fish, stars, rabbits, and dragons, singing moon songs. The festival's core message — that the round moon mirrors the roundness of family reunion — remains universally felt across Chinese culture worldwide.</p>"},
      {icon:"🔥",name:"Qingming Festival – Tomb Sweeping Day",month:"April 4–6",tags:["Ancestral","Spring","Tomb Sweeping","Cultural"],
       detail:"<p><em>Qingming</em> — meaning 'Clear and Bright' — is one of China's most ancient and culturally important festivals, a day dedicated to honouring and remembering deceased ancestors by tending to their graves and making offerings. Falling on the 104th day after the winter solstice (typically April 4–6), Qingming is both a solemn ancestral rite and a celebration of spring's arrival — one of the 24 solar terms of the traditional Chinese calendar that have governed agricultural life for millennia.</p><p>The central practice of Qingming is <em>saomu</em> — tomb sweeping. Families travel to cemeteries and ancestral burial sites to clean graves, pull weeds, repaint inscriptions, and arrange fresh flowers. Offerings of food, incense, and <em>joss paper</em> (specially printed paper representing money, clothes, or luxury goods) are burned to provide for the deceased in the afterlife. Three bows are made before the grave. In many regions, the entire extended family — sometimes spanning four generations — makes this journey together, with grandparents teaching grandchildren the names, stories, and virtues of those who came before.</p><p>The custom of burning paper offerings is particularly elaborate and visually striking. Beyond simple paper money, families burn intricately crafted paper models of houses, cars, smartphones, televisions, and brand-name goods — a reflection of contemporary consumer culture grafted onto a 2,500-year-old tradition of ensuring the comfort of one's ancestors. Modern Chinese funeral goods shops sell remarkable replicas: paper iPhones, paper Louis Vuitton luggage, paper air conditioners.</p><p>Qingming is also inseparable from spring outings (<em>taqing</em>). The same clear April weather that makes grave-visiting pleasant also invites picnics in newly green parks, kite-flying (considered therapeutic and symbolically releasing bad luck), and the eating of <em>qingtuan</em> — bright green rice dumplings made with mugwort or barley grass juice, filled with sweet bean paste. In Hangzhou and Suzhou, the willow-lined lakesides fill with families in light spring clothing, and the combination of solemn remembrance and natural joy perfectly captures Qingming's bittersweet character.</p>"},
    ]},
    "South Korea": {flag:"🇰🇷", festivals:[
      {icon:"🎑",name:"Chuseok – Korean Thanksgiving",month:"15th day of 8th Lunar Month",tags:["Harvest","Ancestral","Family","3 Days"],
       detail:"<p>Chuseok — often called the 'Korean Thanksgiving' or 'Korean Harvest Moon Festival' — is the most important traditional holiday in South Korea, observed over three days around the full moon of the eighth lunar month (usually September). It triggers one of the largest population movements in Asia, as tens of millions of Koreans travel to their ancestral hometowns to be with family.</p><p>The heart of Chuseok is <em>charye</em> — an ancestral memorial rite performed on the morning of the main holiday. Families prepare an elaborate ritual table laden with specially prepared foods: steamed rice, soup, grilled meats, braised fish, seasoned vegetables, rice wine (<em>baeju</em>), and most importantly, <em>songpyeon</em> — half-moon shaped rice cakes filled with sesame seeds, chestnuts, red beans, or honey, steamed over a bed of fragrant pine needles. The preparation of songpyeon is a cherished family activity: according to tradition, a woman who shapes beautiful songpyeon will have a beautiful daughter or an easy childbirth.</p><p>The charye ceremony involves bowing deeply before the ancestral table, offering food and drink to the departed, and sharing the meal together as an extended family. Following charye, families visit ancestral graves (<em>seongmyo</em>) to clean and tend them, pour libations, and spend time together outdoors. This practice, called <em>beolcho</em>, involves clearing weeds and debris from the burial mound and is considered a profound act of filial piety.</p><p>Beyond the solemn rituals, Chuseok is also joyful and festive. Traditional games take centre stage: <em>ganggangsullae</em> — a circle dance performed by women under the full moon, UNESCO-listed — originated as a women's communal celebration during the Joseon Dynasty. <em>Ssireum</em> (Korean wrestling) tournaments are broadcast on national television. <em>Juldarigi</em> (tug-of-war) is played in teams representing the east and west of a village, with winners believed to have a bountiful harvest. Younger generations have introduced new elements — K-pop concerts and hanbok photo events at palaces — but the primacy of family reunion remains deeply felt across the Korean peninsula.</p>"},
      {icon:"🌸",name:"Cherry Blossom Festival – Yeouido",month:"April",tags:["Spring","Seoul","Cherry Blossom","Nature"],
       detail:"<p>South Korea's most celebrated spring event is the Cherry Blossom Festival along the Yeouido Hangang riverside in Seoul, where a 1.7-kilometre stretch of road called <em>Yunjunno</em> is lined with hundreds of magnificent yoshino cherry trees that burst into full bloom each April. For approximately two weeks, Seoul is transformed into a dreamscape of pale pink and white, drawing an estimated 1 million visitors over the festival period.</p><p>South Koreans celebrate <em>beot-kkot</em> (cherry blossom) season with the same reverent enthusiasm as Japan's hanami culture. The seasonal anticipation begins weeks before the first bloom, with meteorological institutes issuing blossom forecasts and media covering the 'bloom front' as it advances northward from Jeju Island through the mainland. When the first flowers open in Yeouido, the news is treated like a national celebration.</p><p>The official festival includes outdoor concerts on temporary stages among the blossoms, traditional music (<em>gugak</em>) showcases, street food stalls selling <em>hotteok</em> (sweet pancakes), <em>tteokbokki</em> (spicy rice cakes), and seasonal cherry blossom-themed treats including sakura-flavoured ice cream and lattes. Photography is inescapable — the blossoms are one of Korea's most photographed subjects, generating a measurable boost in professional and amateur photography activity across the country.</p><p>Beyond Seoul, other famous blossom festivals take place across Korea: the Gyeongju Cherry Blossom Festival along Bomun Lake offers a backdrop of ancient Silla Kingdom ruins; Jinhae's <em>Gunhangje</em> Festival in South Gyeongsang Province is considered by many the most spectacular in Korea, with 360,000 cherry trees transforming the entire naval city pink. The famous Gyeonghwa Station — where a country rail track is canopied by blossom branches — has become one of Korea's most iconic Instagram locations. For Koreans, the cherry blossom season carries the same bittersweet resonance as in Japan — a reminder of beauty's fleeting nature and the importance of pausing to appreciate it with the people you love.</p>"},
    ]},
    "Thailand": {flag:"🇹🇭", festivals:[
      {icon:"💦",name:"Songkran – Thai New Year Water Festival",month:"April 13–15",tags:["New Year","Water Fight","Buddhist","3 Days"],
       detail:"<p>Songkran is Thailand's traditional New Year celebration — one of the world's most joyfully chaotic and visually spectacular festivals — and has evolved from a sacred Buddhist ceremony into the planet's most enormous water fight. Celebrated on April 13–15 (and sometimes extended to a week in tourist regions), Songkran marks the Sun's transition into Aries on the astrological calendar, signifying the beginning of the traditional Thai new year.</p><p>The name 'Songkran' comes from the Sanskrit <em>sankranti</em>, meaning 'astrological passage.' Traditionally, the gentle pouring of scented water over the hands of elders and sacred Buddha images was a ritual of blessing and purification — water washing away the misfortunes and sins of the old year. Younger generations would travel home to pay respects to parents and grandparents, offering fragrant water as a mark of reverence. Buddhist temples across Thailand attract thousands for morning merit-making: offerings of food to monks, bathing of Buddha statues, and the ceremonial release of birds and fish as acts of compassion.</p><p>The modern street celebration is something else entirely — and magnificent in its own right. Armed with everything from delicate water pistols to industrial-grade super soakers, garden hoses, and pickup trucks fitted with enormous water tanks, Thai people of all ages engage in an all-day, three-day drenching of every person in sight. The streets of Bangkok's Silom Road, Chiang Mai's moat road, Pattaya Beach Road, and Phuket's Bangla Road become rivers of festivity. Talcum powder paste is smeared on faces and arms by strangers as a cooling blessing. DJ stages, giant water slides, and foam cannons are set up in festival zones across the country.</p><p>The festival draws over 10 million domestic and international tourists, generating significant economic activity. The Chiang Mai moat festival is widely considered the most spectacular, with the ancient moat itself becoming the epicentre. Thailand's Ministry of Tourism estimates the holiday generates the equivalent of 3–4% of annual tourism GDP. The cool water in the scorching heat of Thailand's pre-monsoon April is both practical relief and a profound metaphor for renewal, cleansing, and the joy of beginning again.</p>"},
      {icon:"🕯️",name:"Yi Peng – Sky Lantern Festival",month:"November (Full Moon of 12th Month)",tags:["Lanterns","Buddhist","Chiang Mai","Night"],
       detail:"<p>Yi Peng, celebrated in Chiang Mai and northern Thailand during the full moon of the twelfth month of the Thai lunar calendar (usually November), is widely considered one of the most visually breathtaking festivals anywhere in the world. On this single magical night, tens of thousands of illuminated paper lanterns (<em>khom loi</em>) are released simultaneously into the night sky, transforming the darkness above Chiang Mai into a galaxy of drifting golden light — a sight so otherworldly that it has inspired scene designs in major animated films and draws photographers and travellers from across the globe.</p><p>The tradition is rooted in the Lanna Kingdom culture of northern Thailand and carries deep Buddhist significance. The lanterns — cylindrical paper constructions held open by a bamboo ring, with a small fuel cell at the base — are believed to carry away misfortune, sins, and suffering as they float skyward. Releasing a <em>khom loi</em> is an act of making merit: you breathe your wishes and prayers into the lantern before release, and as it ascends, it takes your burdens with it. The act is also seen as an offering of light to the Buddha and to the spiritual realm above.</p><p>The main communal release happens along the banks of the Ping River and in Chiang Mai's historic moat area, where tens of thousands of people gather. At a signal, the sky fills within minutes with an almost supernatural density of rising lights — silent, serene, unhurried. The river below reflects the lights as mirror images. Some lanterns catch and burst into brief orange flames before recovering; others drift for kilometres before finally descending. The effect is hypnotic, and it is common to see strangers standing in silent awe, tears on their faces, watching the sky fill.</p><p>Yi Peng coincides with the national <em>Loy Krathong</em> festival, during which small decorated banana-leaf vessels (<em>krathong</em>) carrying candles, incense, flowers, and a small coin are set afloat on rivers, ponds, and the sea. In Chiang Mai the two festivals merge into a single evening of extraordinary beauty — the sky glowing with rising lanterns above and the river shimmering with floating candles below. It is, by most accounts, one of the most quietly magnificent things a human being can witness.</p>"},
    ]},
    "Indonesia": {flag:"🇮🇩", festivals:[
      {icon:"🌋",name:"Nyepi – Bali Day of Silence",month:"March (Balinese New Year)",tags:["Hindu-Balinese","Silence","Unique","Reflection"],
       detail:"<p>Nyepi — the Balinese Hindu New Year and 'Day of Silence' — is quite possibly the world's most extraordinary national holiday: a 24-hour period of complete and enforced silence, darkness, and stillness observed across the entire island of Bali. On this single day, the airport closes, all vehicles are banned from roads, tourists must remain inside hotels, shops shut, and even internet services are restricted. The streets, normally chaotic with traffic and activity, fall utterly silent. Bali — home to over 4 million people and a major global tourism destination — simply stops.</p><p>The philosophical purpose is both spiritual and practical. According to Balinese Hindu belief, Nyepi marks the start of the new year in the Saka calendar, and the silence is intended to fool the evil spirits (<em>bhuta kala</em>) into believing the island is uninhabited — so they move on, leaving Bali purified and protected for the year ahead. The four prohibitions of Nyepi are: no fire or lights (Amati Geni), no work (Amati Karya), no travel (Amati Lelungan), and no entertainment (Amati Lelanguan). For 24 hours beginning at 6 AM, all of Bali exists in a profound state of meditative withdrawal.</p><p>The drama of Nyepi begins not with silence but with its spectacular opposite — the night before, called <em>Pengerupukan</em>, when enormous papier-mache monster effigies called <em>ogoh-ogoh</em> are paraded through the streets. These grotesque, magnificently crafted demons — some standing 4–5 metres tall — are built over months by village youth groups, each competing to create the most terrifying and elaborate figure. On the eve of Nyepi, they are carried through neighbourhoods in torch-lit processions accompanied by gamelan orchestras, shouting, banging on tin drums, and exploding firecrackers — a cacophonous, joyful exorcism meant to drive out negative energies. The ogoh-ogoh are then burned or stored, and Bali falls into its 24-hour trance.</p><p>Astronomers have noted that Nyepi produces a unique dark sky event: on this night, Bali's normally light-polluted skies clear completely, and the Milky Way becomes visible from its beaches and rice fields. Ecologists note significant reductions in air and noise pollution. The day after Nyepi, <em>Ngembak Gni</em>, is spent in forgiveness: visiting neighbours and family, forgiving debts of emotion and kindness, and beginning the new year with a clean heart.</p>"},
    ]},
    "Iran": {flag:"🇮🇷", festivals:[
      {icon:"🌿",name:"Nowruz – Persian New Year",month:"March 20–21 (Spring Equinox)",tags:["UNESCO","3000 Years","Equinox","Pan-Regional"],
       detail:"<p>Nowruz — meaning 'New Day' in Persian — is the world's oldest continuously celebrated new year festival, observed for over 3,000 years and recognised by UNESCO as an Intangible Cultural Heritage of Humanity. Marking the precise moment of the vernal equinox, Nowruz is celebrated by more than 300 million people across Iran, Afghanistan, Tajikistan, Azerbaijan, Kazakhstan, Kyrgyzstan, Uzbekistan, and Kurdish communities — spanning some of the world's most ancient civilisations.</p><p>Preparation begins weeks before with <em>Khane-tekani</em> ('house shaking') — the most thorough spring-cleaning imaginable, in which every room is scrubbed, carpets washed, curtains replaced, and the house re-decorated. New clothing is purchased for every family member. Seeds of wheat or lentil sprouts are germinated 2–3 weeks before Nowruz: by the New Year, a tray of green shoots called <em>sabzeh</em> sits on the Haft-sin table as a symbol of renewal and life.</p><p>The <em>Haft-sin</em> table is the festival's most iconic centrepiece — an arrangement of exactly seven symbolic items, each beginning with the Persian letter 'sin': <em>sabzeh</em> (sprouted grain for rebirth), <em>samanu</em> (wheat pudding for affluence), <em>senjed</em> (dried oleaster fruit for love), <em>seer</em> (garlic for health), <em>seeb</em> (apple for beauty), <em>somaq</em> (sumac for patience), and <em>serkeh</em> (vinegar for age and wisdom). Families also add a mirror, candles, coloured eggs, a goldfish in a bowl, coins, and hyacinth flowers.</p><p>At the exact moment of the equinox — announced on television and radio — families gather at the Haft-sin, embrace, and exchange blessings of <em>'Nowruzetan mobarak'</em> (Happy New Year). The thirteen-day festival involves daily family visits to relatives, extraordinary feasts, and the exchange of gifts. The holiday culminates on Day 13 — <em>Sizdah Bedar</em> ('thirteen outdoors') — when families picnic in nature, releasing the sabzeh into running water, symbolising the departure of winter's sorrows. The festival represents the Zoroastrian reverence for fire, water, earth, and renewal that predates Islam by millennia — a living thread connecting modern Iranians to the world's first great empire.</p>"},
    ]},
    "Mongolia": {flag:"🇲🇳", festivals:[
      {icon:"🏹",name:"Naadam Festival",month:"July 11–13",tags:["UNESCO","Wrestling","Archery","Horse Racing"],
       detail:"<p>Naadam — from the Mongolian word meaning 'games' — is Mongolia's most important national festival, a three-day celebration of the country's nomadic heritage, warrior culture, and national identity. Held annually on July 11–13 to coincide with Mongolia's National Day, Naadam centres on fierce competition in the 'Three Manly Games': wrestling, horse racing, and archery. The festival has been practised in various forms for centuries and was formally designated a UNESCO Intangible Cultural Heritage of Humanity in 2010.</p><p>The opening ceremony in Ulaanbaatar's Naadam Stadium is a spectacle of colour and military pageantry: soldiers in traditional Chinggis Khan-era armour carry the nine white horse-tail standards that were the sacred battle insignia of Mongol armies; monks blow enormous ceremonial horns; acrobats and dancers in ornate <em>deel</em> (traditional robe) parade across the field. The president officially opens the festival with a formal proclamation, and the entire country watches on television.</p><p>The wrestling competition (<em>Bokh</em>) involves hundreds of wrestlers competing in a single-elimination tournament across multiple rounds. Wrestlers wear a distinctive costume: tight boots, brief shorts, and an open-fronted jacket exposing the chest. They earn prestigious titles — falcon, elephant, lion, titan — with each successive round won. The horse racing spans 15 to 35 kilometres across open steppe and is famously ridden by children aged 5 to 13 — tiny figures in silk racing silks urging horses trained and conditioned for months. The winning horse is called <em>tumnii ekh</em> ('leader of ten thousand') and the rider is celebrated as a national hero.</p><p>Archery is contested by both men and women using traditional Mongolian recurve bows to shoot at small leather cylinders (<em>sur</em>) arranged on the ground. Judges announce the result of each shot with a traditional song and hand gesture. Beyond the stadium, Naadam is celebrated in every aimag (province) of Mongolia simultaneously, with local communities gathering in traditional <em>ger</em> tent circles, sharing fermented mare's milk (<em>airag</em>), roasted mutton, and decades of accumulated pride in their culture's survival and strength.</p>"},
    ]},
  },
  Europe: {
    "Germany": {flag:"🇩🇪", festivals:[
      {icon:"🍺",name:"Oktoberfest",month:"Mid-September to First Sunday in October",tags:["Beer","Folk","Lederhosen","Global"],
       detail:"<p>Oktoberfest is the world's largest beer festival and one of the most celebrated folk festivals on Earth, held annually on Munich's Theresienwiese over 16–18 days. What began in 1810 as a public celebration of Crown Prince Ludwig's marriage to Princess Therese of Saxony-Hildburghausen has grown into a global cultural phenomenon attracting 6–7 million visitors annually from over 60 countries — generating approximately €1.3 billion for Munich's economy.</p><p>The festival opens with a ceremonial procession and the Mayor of Munich tapping the first barrel in the Schottenhamel tent. The cry of 'O'zapft is!' ('It is tapped!') signals the official beginning. Only six Munich breweries — Augustiner, Hofbrau, Hacker-Pschorr, Lowenbrau, Paulaner, and Spaten — are permitted to serve their specially brewed Oktoberfest lager (5.8–6.3% ABV) in the festival's 14 large tents.</p><p>The tents are not tents in any casual sense: each is a vast temporary structure seating 4,000–11,000 guests, furnished with long communal tables and benches, a central stage with a brass band playing traditional Bavarian <em>Oompah</em> music. The air inside is dense with the smell of roasting chickens, pretzels the size of footballs, and Bavarian <em>Weisswurst</em>. Visitors wear traditional Bavarian costume: women in <em>Dirndl</em> (laced bodice dresses with aprons) and men in <em>Lederhosen</em> (leather breeches with suspenders) — worn with great seriousness, as Bavarians consider cheap imitations an affront.</p><p>Beyond the tents, Oktoberfest features a large fairground with roller coasters and carnival games; a smaller section for families called the Oide Wiesn; and an enormous parade on the first Sunday — the <em>Trachten- und Schutzenzu</em> — in which thousands of participants in traditional costumes march for several kilometres. Over its 200-year history, Oktoberfest has been cancelled only 24 times, principally during the two World Wars. Its cultural export has been remarkable: 'Oktoberfest' events are now held in over 80 countries, from Blumenau in Brazil (the world's third-largest) to Kitchener-Waterloo in Canada.</p>"},
      {icon:"🎄",name:"Weihnachtsmarkt – Christmas Markets",month:"Late November to December 24",tags:["Christmas","Winter","Historic","Mulled Wine"],
       detail:"<p>Germany's <em>Weihnachtsmarkte</em> — Christmas markets — are one of Europe's most beloved winter traditions, transforming medieval town squares and cathedral plazas into glowing, fragrant wonderlands of wooden stalls, twinkling lights, and the irresistible aromas of mulled wine, roasted almonds, gingerbread, and pine. With over 2,500 Christmas markets held across Germany annually, the country's yuletide culture is arguably the richest in the world — and the original inspiration for Christmas markets from Strasbourg to Sydney.</p><p>The oldest documented German Christmas market is the <em>Striezelmarkt</em> in Dresden, first recorded in 1434 — making it nearly 600 years old. The <em>Christkindlesmarkt</em> in Nuremberg, first documented in 1628, is arguably the most famous globally, drawing 2 million visitors to the Old Town annually. Frankfurt's <em>Weihnachtsmarkt</em> on Roomerberg square — set against the backdrop of half-timbered medieval buildings — is among the most atmospheric. Cologne's market at the Cologne Cathedral is one of the largest, with seven distinct market zones around the city centre.</p><p>The markets typically open on the first Advent Sunday and run until December 24. Wooden stalls sell handcrafted Christmas ornaments (particularly the renowned <em>Erzgebirge</em> wooden nutcrackers, incense smokers, and pyramid candle holders from Saxony), local speciality foods, and traditional gifts. The culinary offerings are integral: <em>Gluhwein</em> (spiced red wine served piping hot) warms frozen fingers; <em>Lebkuchen</em> (gingerbread hearts) are sold by the box; <em>Stollen</em> — Dresden's rich fruit bread dusted in icing sugar — is shipped worldwide; <em>Bratwurst</em> sizzles on outdoor grills.</p><p>Beyond the commerce, German Christmas markets carry a deeply social function: gathering places for entire communities during the coldest, darkest weeks of the year. Companies host their Christmas party on the market; school classes visit; grandparents take grandchildren to see the Nativity scene. Choral groups sing <em>Weihnachtslieder</em> (Christmas carols) from church steps; carriage rides loop through the old town. The German Christmas market model has been adopted across Europe and the world, but the original Bavarian, Saxon, and Rhineland markets retain an authenticity and atmosphere that is irreplaceable.</p>"},
    ]},
    "Italy": {flag:"🇮🇹", festivals:[
      {icon:"🎭",name:"Venice Carnival – Carnevale di Venezia",month:"2 weeks before Lent (February)",tags:["Masks","1268 AD","Renaissance","Historic"],
       detail:"<p>The Venice Carnival — <em>Carnevale di Venezia</em> — is one of the world's most ancient, distinctive, and visually ravishing festivals, first recorded in 1268 AD and rooted in the tradition of the Most Serene Republic of Venice, which governed this extraordinary island city for over a millennium. For two weeks before Ash Wednesday, Venice is further transfigured by elaborate masks, Renaissance costumes, impromptu theatrical performances, candlelit balls, and a quality of dreamlike unreality that has enchanted visitors from across the world for centuries.</p><p>The festival's defining object is the Venetian mask. In the centuries of the Republic, masks served a remarkable social function: when worn in public, a masked Venetian shed their social class entirely. A nobleman could mingle anonymously with a servant; a woman of rank could move freely in public without judgment; debts could be temporarily forgotten. The mask equalised all who wore it, creating a brief annual democracy of disguise. The principal masks are the <em>bauta</em> (full-face white mask with a prominent beak), the <em>moretta</em> (black oval face mask traditionally held in place by a button clenched between the teeth — rendering the wearer silent), the <em>colombina</em> (a half-mask, ornate and jewelled), and the grotesque long-nosed <em>medico della peste</em> (plague doctor), originally designed to hold aromatic herbs believed to protect against plague.</p><p>The centrepiece of the modern Carnival is the <em>Flight of the Angel</em> (<em>Volo dell'Angelo</em>), in which a specially chosen person descends on a wire from the bell tower of St. Mark's Campanile across the vast Piazza San Marco, showering the thousands below with confetti. The Piazza itself is the festival's primary stage: masked revellers pose for photographs, compete in costume contests judged from a stage, and parade in extraordinary Renaissance-inspired ensembles of silk brocade, velvet, lace, and gold. Private masked balls in Venice's historic palazzos are booked months in advance and attended in extraordinary period costume.</p><p>The festival draws over 3 million visitors to a city whose year-round population is barely 260,000, filling every hotel and creating long queues at the <em>vaporetti</em> (water buses) that serve as Venice's streets. The carnival was banned by Napoleon in 1797 and revived in 1979. Today it stands as one of Italy's most iconic cultural exports and a living connection to the Renaissance world that produced it.</p>"},
      {icon:"🔥",name:"Carnevale di Viareggio",month:"February (3 weeks)",tags:["Floats","Satire","Tuscan","Giant Puppets"],
       detail:"<p>While Venice may be Italy's most famous Carnival, the Carnevale di Viareggio on Tuscany's Versilia coast is arguably its most spectacular in pure visual scale — a three-week extravaganza of enormous satirical papier-mache floats, some rising 20 metres high, depicting politicians, celebrities, and social figures in outrageously exaggerated and often brilliantly mocking caricatures. The Viareggio Carnival has been held since 1873 and is today considered one of the finest carnival events in the world, drawing approximately 600,000 visitors annually to a small Tuscan coastal city of 64,000 inhabitants.</p><p>The floats of Viareggio are not merely decorative — they are political and satirical statements of extraordinary craftsmanship. Each float is built over months by teams of sculptors, engineers, and painters in dedicated workshops (<em>hangars</em>) along the seafront. The figures are animated with internal mechanical systems: a politician's head might nod, a celebrity's eyes might wink, an entire scene might rotate and transform as the float passes. The artistic standards are remarkably high — winners compete for national prestige and substantial cash prizes. Past floats have depicted Angela Merkel as an austerity vampire, Donald Trump as a wrecking ball, Pope Francis as a tango dancer — always with sharp wit and considerable craft.</p><p>The parades take place on Sunday afternoons on Viareggio's famous Passeggiata — a grand seafront promenade flanked by Art Nouveau buildings and Liberty-style villas. Participants wear elaborate costumes and masks; confetti cannons fire continuously; brass bands and DJ stages line the route. The finale is a spectacular fireworks display over the sea. Beyond the main parade, Viareggio's Carnival includes masked balls, children's parades, concerts, and a lively street food scene dominated by Tuscan specialities — <em>cecina</em> (chickpea flatbread), <em>cacciucco</em> (fish stew), and <em>cantucci</em> dipped in <em>vin santo</em>.</p><p>The Carnevale di Viareggio carries a distinctly leftist and working-class tradition compared to Venice's aristocratic atmosphere: it was born in the coastal workers' community and its political satire has always punched upward. Today it remains one of the most important expressions of Italian popular culture — irreverent, beautiful, and absolutely committed to making the powerful look ridiculous in papier-mache.</p>"},
    ]},
    "Spain": {flag:"🇪🇸", festivals:[
      {icon:"🍅",name:"La Tomatina",month:"Last Wednesday of August",tags:["Unique","Food Fight","Valencia","Fun"],
       detail:"<p>La Tomatina is the world's most gleefully absurd festival — an organised mass tomato fight held in the small Valencian town of Bunol, population 9,000, on the last Wednesday of August each year. For exactly one hour, up to 20,000 participants hurl approximately 150,000 kilograms of overripe tomatoes at each other in the town's main street, creating a river of red pulp that transforms the entire neighbourhood into a surreal, slippery, laughing chaos of tomato warfare.</p><p>The origin story of La Tomatina is gloriously accidental. In 1945, a group of young men jostling to participate in a giant figure parade accidentally knocked a participant off a float. In the resulting argument, they grabbed tomatoes from a nearby vegetable stall and began hurling them at each other. The fight was broken up by police, but the following year the same group returned intentionally — bringing their own tomatoes. Despite repeated attempts by local authorities to ban it, the tradition refused to die. The Spanish government officially recognised La Tomatina as a festival of national tourist interest in 2002.</p><p>The rules are simple but strictly enforced: tomatoes must be squashed before throwing (to prevent injury), no bottles or hard objects may be thrown, participants must yield when the water cannon fires the starting signal, and everyone must stop immediately at the ending signal. Trucks carrying the tomatoes roll slowly through the main street with participants climbing on top to push them off. Within minutes, the street is shin-deep in red pulp. The smell of tomato and sun is overwhelming. Participants emerge bright red from head to toe.</p><p>The cleanup is surprisingly rapid: fire trucks hose down the streets with water, and the acidic tomato juice has a mild disinfecting effect, leaving the cobblestones notably clean. Locals advise wearing old clothes (which will be destroyed), goggles, and closed shoes. The fiesta officially begins the day before with a paella cooking competition, music concerts, and fireworks, creating a multi-day community festival of Valencian food, culture, and summer joy around the central tomato spectacle. The festival generates approximately €15 million for Bunol annually — a remarkable economic boost for a tiny town.</p>"},
      {icon:"🔥",name:"Las Fallas – Festival of Fire",month:"March 15–19 (peak)",tags:["UNESCO","Fire","Valencia","Sculptures"],
       detail:"<p>Las Fallas de Valencia is one of Spain's most dramatic, noisy, and spectacular festivals — a five-day celebration of fire, art, and communal identity that culminates on the night of March 19 when hundreds of enormous satirical sculptures, some costing over €800,000 to build and standing 10–20 metres tall, are simultaneously set ablaze across the entire city of Valencia. UNESCO inscribed Las Fallas on the Intangible Cultural Heritage of Humanity list in 2016.</p><p>The sculptures — called <em>fallas</em> — are constructed over an entire year by neighbourhood associations called <em>casals faller</em>. These elaborate papier-mache and polystyrene figures typically depict satirical scenes mocking politicians, celebrities, social phenomena, and local issues — a Valencian tradition of political commentary through art stretching back centuries. Each neighbourhood commissions its own falla, ranging from small community efforts to breathtaking monumental works requiring teams of professional sculptors and months of labour.</p><p>The five days also feature the <em>Mascelta</em> — a daily percussion performance using firecrackers and explosives timed to create a deafening rhythmic crescendo in the Plaza del Ayuntamiento at exactly 2 PM each day, attended by 100,000+ people. The sound is felt physically in the chest and has been described as 'music made of gunpowder.' The competition among neighbourhoods is fierce, with expert judges awarding prizes for best falla. The winning sculptures are exempted from the final burning.</p><p>On the final night, <em>La Crema</em> — the burning — begins at midnight. Firetrucks stand ready as one falla after another is ignited. The fires burn for hours; sparks fill the sky; heat radiates from city blocks. By dawn, 700 sculptures representing months of work, millions of euros, and an entire year of neighbourhood pride are reduced to ash — and the Valencians, weeping and laughing, begin planning next year's falla. It is one of the most cathartic, beautiful, and uniquely human cultural acts on Earth: creating beauty with the full knowledge that it will be destroyed.</p>"},
    ]},
    "United Kingdom": {flag:"🇬🇧", festivals:[
      {icon:"🎪",name:"Edinburgh Festival Fringe",month:"August (3 weeks)",tags:["Arts","Comedy","Theatre","World's Largest"],
       detail:"<p>The Edinburgh Festival Fringe is the world's largest arts festival — an extraordinary, unruly, democratic explosion of performance art, comedy, theatre, dance, circus, music, and spoken word that consumes the Scottish capital for three weeks every August. What began in 1947 when eight uninvited theatre companies performed on the 'fringe' of the inaugural Edinburgh International Festival has grown into a phenomenon of astonishing scale: approximately 3,500 shows performed in over 300 venues by 25,000+ performers from 60+ countries, with an audience exceeding 3 million ticket sales — making it larger than any other performing arts festival on Earth.</p><p>The Fringe operates on a uniquely open-access model: any performer who can find a venue can participate. There is no selection committee, no jury, no curatorial gatekeeping. This democratic ethos has made the Fringe simultaneously chaotic and electric — a genuine free market of artistic ambition in which a 19-year-old's first solo comedy show competes for audiences alongside established West End productions. Rowan Atkinson, Emma Thompson, Stephen Fry, Russell Brand, Flight of the Conchords, and Tim Minchin first gained major recognition on the Royal Mile cobblestones or in Fringe venue basements.</p><p>The venues themselves are part of the magic. The Fringe commandeers every available space in Edinburgh — converted churches, underground vaults, university lecture halls, pub basements, tents in gardens, car parks, and railway arches. The Pleasance Courtyard, Assembly Rooms, Gilded Balloon, and Underbelly have become legendary Fringe institutions. The Royal Mile becomes a permanent outdoor performance space: jugglers, fire-eaters, string quartets, stand-up comedians, and experimental theatre companies compete for passing crowds, handing out flyers and performing extracts from their shows in an endless free street festival from 10 AM to midnight daily.</p><p>The Fringe's economic and cultural impact on Edinburgh is extraordinary: it generates approximately £200 million for the city annually, fills every hotel, hostel, and spare room, and transforms a city of 500,000 into a temporary cultural capital of the world. The prestigious <em>Fringe First</em> award has launched hundreds of theatrical careers. For the city, August is simultaneously exhausting and exhilarating — a month-long creative fever that Edinburghers simultaneously complain about and fiercely love.</p>"},
    ]},
    "France": {flag:"🇫🇷", festivals:[
      {icon:"🎶",name:"Fete de la Musique",month:"June 21 (Summer Solstice)",tags:["Music","Free","Nationwide","Solstice"],
       detail:"<p>Fete de la Musique — the Festival of Music — is one of France's most joyful and uniquely democratic cultural traditions: a single day each year, June 21 (the summer solstice), on which professional and amateur musicians of every genre perform freely in the streets, parks, courtyards, railway stations, shop doorways, and public squares of every city and town in France. Entry to every performance is completely free. Anyone can perform anywhere. The result is a nationwide, all-day, all-night, all-genre, all-ability celebration of music in its purest, most communal form.</p><p>The festival was created in 1982 by French Minister of Culture Jack Lang and musician Maurice Fleuret, who had discovered through a survey that five million French people played a musical instrument but rarely performed in public. Their vision: one day a year when all those instruments come out into the streets. The name is a deliberate double meaning: 'Fete de la Musique' also sounds like 'Faites de la musique' — 'Make music.' The concept was an instant success and has been a French institution ever since.</p><p>On June 21, Paris transforms completely. The streets of the Marais, Saint-Germain, Montmartre, and Bastille throb with competing sounds: jazz quartets outside cafes; classical string ensembles in church courtyards; punk bands in car parks; West African drumming circles in parks; electronic DJs on rooftops; choral groups in the Metro; opera singers on balconies. The city's official venues — the Opera Garnier, the Palais Royal gardens, various ministry courtyards — open their doors for free concerts. Crowds drift from performance to performance, guided by sound rather than schedule.</p><p>The concept has spread to over 120 countries and 700 cities worldwide — from Berlin to Buenos Aires, Beirut to Mumbai — making Fete de la Musique one of France's most successful cultural exports. In its universality, it expresses something deeply important: that music belongs to everyone, that the street is a concert hall, and that the highest form of musical culture is not in the elite institution but in the spontaneous, freely given gift of one person playing for another in the open air.</p>"},
    ]},
  },
  Americas: {
    "Brazil": {flag:"🇧🇷", festivals:[
      {icon:"🎭",name:"Carnival – Rio de Janeiro",month:"4 Days before Ash Wednesday",tags:["Samba","UNESCO","2M Daily","World's Biggest"],
       detail:"<p>Rio de Janeiro's Carnival is the world's largest carnival by almost every measure — the greatest street party in human history, attracting over 2 million people to the streets of Rio every day for five days, with a total attendance across the festival period exceeding 6 million visitors. The economic contribution exceeds $1.5 billion USD in a single week. Yet beyond the statistics, Rio Carnival is something more difficult to quantify: a profound expression of Brazilian identity, joy, resilience, and the transformative power of music and movement.</p><p>The festival's centrepiece — and its highest artistic expression — is the Sambodrome parade. Along the 700-metre purpose-built parade boulevard designed by Oscar Niemeyer, twelve elite <em>samba schools</em> each year compete in the world's most spectacular pageant. Each school — representing a neighbourhood or community, often among Rio's most impoverished — fields 3,000 to 5,000 members: <em>passistas</em> (samba dancers), <em>baianas</em> (elderly women in traditional Bahian dress spinning in circles), flag-bearers, percussionists, and float teams. Preparation begins the day after the previous year's Carnival and costs between R$5 million and R$30 million per school.</p><p>Each school presents a themed performance called an <em>enredo</em> (storyline) — a musical and visual narrative that can celebrate Brazilian history, African heritage, environmental causes, or political commentary. Floats rise 8–12 metres high, covered in thousands of feathers, sequins, LEDs, and moving mechanical figures. Costumes range from near-naked elaborations of feathered glory to armoured Amazonian warriors. The judging is meticulous — points awarded for percussion, harmony, evolution, costumes, floats, and samba-enredo performance — and the announcement of the Champion School generates the emotional intensity of a World Cup final.</p><p>Beyond the Sambodrome, Rio's street Carnival (<em>Carnaval de rua</em>) is equally vital: over 600 <em>blocos</em> (street bands) parade through every neighbourhood. Frevo, axe, funk, and forro mix with samba in a sonic tapestry that reaches every corner of the city. The most famous blocos — Cordao do Bola Preta, Sargento Pimenta — draw hundreds of thousands in a single parade. Costume is mandatory in spirit: glitter, feathers, sequins, and elaborate fantasy outfits are the language of Carnival participation.</p>"},
    ]},
    "Mexico": {flag:"🇲🇽", festivals:[
      {icon:"💀",name:"Dia de los Muertos",month:"November 1–2",tags:["UNESCO","Aztec","Colourful","Ancestral"],
       detail:"<p>Dia de los Muertos — the Day of the Dead — is Mexico's most internationally recognised and emotionally profound festival: a two-day celebration that turns the Western concept of death entirely on its head. Rather than mourning, Mexico honours its deceased loved ones with colour, food, music, and joy — building the understanding that the dead are not gone but merely absent, temporarily crossing back through a thinning veil to visit on these two sacred nights. UNESCO recognised it in 2008 as an Intangible Cultural Heritage of Humanity. The festival's imagery has conquered global popular culture, appearing in Pixar's <em>Coco</em>, James Bond's <em>Spectre</em>, and countless artistic traditions worldwide.</p><p>The festival's roots are indigenous — rooted in Aztec (Mexica) traditions surrounding the goddess Mictecacihuatl, Lady of the Dead, who was believed to watch over the bones of the deceased. When Spanish colonisers arrived in the 16th century, they attempted to absorb these traditions into Catholic feast days — All Saints' Day (November 1) and All Souls' Day (November 2) — creating the syncretic celebration that exists today: fundamentally indigenous in spirit, superficially Catholic in calendar.</p><p>The festival's most iconic element is the <em>ofrenda</em> — the altar of offerings. Constructed in homes, cemeteries, schools, and public plazas, ofrendas are multi-tiered structures decorated with <em>cempasuchil</em> (marigold flowers, whose intense orange colour and fragrance guide spirits home), photographs of the deceased, candles, incense (<em>copal</em>), the departed's favourite foods and drinks, and salt and water for the journey. The marigold petals are sometimes strewn from the cemetery gate to the family home, creating a golden path. The deceased's favourite meal — whether mole negro, tamales, or mezcal — is cooked fresh and placed on the altar.</p><p>Cemetery vigils on the night of November 1–2 are extraordinary. In Oaxaca, Patzcuaro, and Mixquic, entire families gather at gravesites from dusk through dawn, decorating graves with elaborate marigold carpets and candles, sharing food and stories, playing music the deceased loved, and simply being present. The cemeteries transform into brilliantly lit, flower-covered garden parties of remembrance. Mariachis and brass bands move between graves serenading the departed. Children wear skull makeup (<em>calavera</em>) and skeleton costumes. The atmosphere is simultaneously sacred and festive — grief made gentle by beauty, and death made familiar by love.</p>"},
      {icon:"🎆",name:"Grito de Independencia",month:"September 15–16",tags:["Independence","Historic","Nationwide","Patriotic"],
       detail:"<p>El Grito de Independencia — the Cry of Independence — is Mexico's most important national celebration, a patriotic festival observed on the night of September 15 and throughout September 16 to commemorate the beginning of Mexico's War of Independence in 1810. The centerpiece is the re-enactment of <em>El Grito</em> (The Cry) — the famous rallying call issued by Father Miguel Hidalgo in the predawn hours of September 16, 1810, from the church of the town of Dolores, Guanajuato, urging the Mexican people to revolt against Spanish colonial rule.</p><p>At 11 PM on September 15, the President of Mexico steps onto the balcony of the National Palace in Mexico City's Zocalo plaza to ring the Bell of Independence — the same bell that hung in Hidalgo's church in Dolores in 1810 and was moved to the National Palace in 1896 — and shouts the words of the Grito: 'Vivan los heroes que nos dieron patria! Viva la Independencia nacional! Viva Mexico! Viva Mexico! Viva Mexico!' ('Long live the heroes who gave us our homeland! Long live national Independence! Long live Mexico!') followed by the ringing of the bell. The crowd of 100,000+ in the Zocalo echoes each phrase in a thunderous call-and-response that rolls across the vast plaza.</p><p>Simultaneously, every governor in every state capital performs the same ceremony from the balcony of their state palace; every mayor in every town performs it in their main plaza; families watching on television echo it from their living rooms. For one moment, all of Mexico shouts together. The plaza explodes with fireworks, confetti cannons, and the green, white, and red of the national flag. Mariachi orchestras play; traditional dances are performed; street food vendors sell enchiladas, tamales, chiles en nogada (the quintessentially patriotic dish — green, white, and red like the flag), and cups of atole.</p><p>September 16, the actual Independence Day, features military parades in Mexico City along the Paseo de la Reforma, with soldiers, cadets, tanks, military aircraft, and floats representing each state. Schools hold their own Grito ceremonies; children dress in traditional Charro and China Poblana costumes. It is one of the few days in the year when Mexican nationalism is expressed with unambiguous, joyful pride — a reminder of the courage that transformed a colony into a nation.</p>"},
    ]},
    "USA": {flag:"🇺🇸", festivals:[
      {icon:"🎠",name:"Mardi Gras – New Orleans",month:"February–March (before Lent)",tags:["Jazz","Masks","Parades","New Orleans"],
       detail:"<p>New Orleans' Mardi Gras — Fat Tuesday — is the culmination of a Carnival season that begins on January 6 (Epiphany) and builds through weeks of masked balls, parades, and street parties to an explosive final five-day crescendo before Ash Wednesday. One of the oldest and most distinctive festivals in North America, New Orleans Mardi Gras draws approximately 1.4 million visitors to a city of 370,000 each year, generating over $840 million for the local economy, and producing a cultural experience unlike anything else on the continent.</p><p>The festival's roots in New Orleans stretch to 1699, when French explorer Pierre Le Moyne d'Iberville made camp on a spot he named Point du Mardi Gras — the earliest European settlement in what would become Louisiana. By the 18th century, Mardi Gras was a fixture of the French colonial culture; by the 19th century, the tradition of elaborate parade floats and the practice of throwing trinkets to crowds had become established. The iconic plastic bead necklaces, doubloons (commemorative coins), and decorated plastic cups thrown from floats began in the 1870s and are now the festival's most recognisable symbol — millions are produced and thrown each year, and locals measure their Mardi Gras prowess in beads caught.</p><p>The city's dozens of <em>krewes</em> — social organisations that organise and fund the parades — each have their own history, traditions, and parade routes. The oldest is the Krewe of Rex, whose king is crowned each Mardi Gras with enormous ceremony. The Krewe of Zulu, a historically Black krewe founded in 1909, is famous for hand-decorated coconuts — the most coveted throw of all. The floats are elaborate multi-tiered structures built on converted military vehicles, often featuring moving parts, lights, and costumed riders in matching themed outfits throwing thousands of items to the crowds lining the streets 10–15 people deep.</p><p>Bourbon Street in the French Quarter becomes the festival's anarchic heart: jazz, blues, funk, and brass band music pour from every bar simultaneously; costumed revellers of every description crowd the narrow street; balconies overflow with partygoers. But the true soul of New Orleans Mardi Gras lives in the neighbourhood parades and the <em>Indian tribes</em> — Black Mardi Gras Indian groups who spend all year hand-sewing extraordinary feathered suits of Native American-inspired regalia and parade on Mardi Gras morning in a tradition of extraordinary cultural depth and beauty.</p>"},
      {icon:"🎪",name:"Burning Man",month:"Late August (1 week)",tags:["Art","Experimental","Community","Desert"],
       detail:"<p>Burning Man is one of the world's most extraordinary and unconventional festivals — an annual week-long gathering in the Black Rock Desert of Nevada that creates a temporary city of approximately 70,000 people, governed by ten radical principles, and culminating in the ceremonial burning of a massive wooden effigy called 'The Man' on Saturday night. Since its origins as a small bonfire gathering on Baker Beach in San Francisco in 1986, Burning Man has grown into a global counterculture phenomenon with a dedicated community, regional events on every continent, and a profound influence on art, technology culture, and alternative community organisation worldwide.</p><p>The ten principles that define Burning Man's culture include Radical Inclusion (anyone may be a part of Burning Man), Gifting (the event is devoted to acts of gift giving — nothing is for sale except ice and coffee), Decommodification (no commercial sponsorship or advertising), Radical Self-Reliance (individuals must survive the harsh desert environment through their own preparation), Radical Self-Expression, Communal Effort, Civic Responsibility, Leaving No Trace (the desert must be left exactly as found), Participation (everyone is invited to work and create, not merely spectate), and Immediacy (immediate experience is the most important touchstone of value).</p><p>The temporary city — called Black Rock City — is built from scratch each year in a precise semicircular grid around a central plaza. Large art installations, some the size of buildings, are constructed by teams of artists who receive grants through a competitive process. Mutant vehicles (elaborately decorated, art-car licensed vehicles) cruise the playa. At night, the desert transforms into a landscape of fire, LEDs, and sound — towering flame sculptures erupt, art cars with 50,000-watt sound systems create impromptu dance floors in the darkness, and the horizon glows with the lights of 70,000 people experiencing something genuinely unlike ordinary life.</p><p>The burning of The Man — a 40+ metre wooden figure atop a multi-story structure — on Saturday night is the festival's central ritual: a massive bonfire attended by the entire city, surrounded by fire spinners, drummers, and elaborate pyrotechnic displays. The ceremony has no fixed meaning — participants project onto it whatever they bring. The Temple, a second structure burned more quietly on Sunday, serves as a collective memorial where tens of thousands leave photographs, letters, and mementoes of lost loved ones. Its burning, in absolute silence, is frequently described as the most emotionally powerful experience of the week.</p>"},
    ]},
    "Peru": {flag:"🇵🇪", festivals:[
      {icon:"☀️",name:"Inti Raymi – Festival of the Sun",month:"June 24 (Winter Solstice)",tags:["Inca","UNESCO","Cusco","Revival"],
       detail:"<p>Inti Raymi — 'Festival of the Sun' in Quechua — is the ancient Inca celebration of Inti, the Sun God, held annually on June 24 to honour the winter solstice in the Southern Hemisphere and pray for the sun's return and fertile growing seasons ahead. For the Inca Empire — the largest empire in pre-Columbian America — Inti was the supreme deity and divine father of the Sapa Inca (emperor). Inti Raymi was the most important of the Inca calendar's four great festivals.</p><p>The festival was banned by the Spanish colonial authorities in 1535 as part of a systematic suppression of indigenous religion and culture. For four centuries, the ceremony survived only in fragmentary colonial chronicles. Then in 1944, Peruvian playwright Fabre Guzman Palomino led a revival in Cusco — staging a dramatic theatrical reconstruction of the ceremony based on historical accounts. The modern Inti Raymi, held at the fortress of Sacsayhuaman above Cusco, now draws over 100,000 spectators and has become the second-most important tourist event in South America after Rio Carnival.</p><p>The ceremony begins in the morning at the Coricancha (Temple of the Sun) in Cusco, where an actor portraying the Sapa Inca formally addresses his people and the sun. A ceremonial procession in full Inca imperial costume — the Sapa Inca carried in a golden litter, surrounded by priests, attendants, and hundreds of performers in bright woven textiles — winds through Cusco's colonial streets to the rhythmic beat of drums and the haunting notes of <em>quena</em> (bamboo flute). The route passes through the Plaza de Armas before ascending to Sacsayhuaman, where the main ceremony unfolds against the dramatic backdrop of the Andes.</p><p>At Sacsayhuaman — built from precisely fitted stones weighing up to 120 tonnes without mortar — 700 performers in period costume reenact the central ritual: the Sapa Inca raises a golden goblet of chicha (maize beer) to the sun, offerings are made, and a symbolic llama is 'sacrificed' (no actual animal is harmed in the modern version). For many of Cusco's Quechua-speaking indigenous community, Inti Raymi is not merely a tourist show but a living connection to an ancestry brutally interrupted — a moment of cultural pride and continuity that grows deeper every year as Quechua language and Andean traditions experience a renaissance.</p>"},
    ]},
  },
  Africa: {
    "Ethiopia": {flag:"🇪🇹", festivals:[
      {icon:"✝️",name:"Timkat – Ethiopian Epiphany",month:"January 19–20",tags:["Orthodox","UNESCO","Ancient","Unique"],
       detail:"<p>Timkat — the Ethiopian Orthodox celebration of Epiphany — is one of Africa's most spectacular and deeply sacred religious festivals, commemorating the baptism of Jesus Christ in the River Jordan. Celebrated on January 19, Timkat is a three-day festival that is unique in the world for its vivid combination of ancient religious ceremony, community festivity, and sheer visual beauty. UNESCO inscribed Timkat on the Intangible Cultural Heritage list in 2019.</p><p>The ceremony centres on the <em>tabot</em> — a replica of the Ark of the Covenant, which Ethiopian Orthodox tradition holds is kept at the Church of Our Lady Mary of Zion in Axum. Each Ethiopian church has its own tabot, and on Timkat eve, these sacred objects are carefully wrapped in rich ceremonial cloth, placed on the head of a priest, and carried in elaborate procession to a body of water. The processions move through the streets accompanied by priests in white robes and golden crowns, deacons carrying ceremonial crosses and censers streaming incense, and crowds of thousands in traditional white cotton garments called <em>habesha kemis</em>, singing ancient hymns in the liturgical language Ge'ez.</p><p>The most extraordinary celebration is in Gondar, the former imperial capital, where the pre-dawn procession of dozens of tabot-bearing priests winds down to the magnificent 17th-century Royal Swimming Pool (<em>Fasilides Bath</em>). At dawn on January 19, the pool — specially filled for the occasion — is blessed by the Patriarch, and thousands of white-clad pilgrims wade in, plunge fully, and splash each other in a mass reenactment of baptism and spiritual renewal. The sight of thousands of white garments, golden processional crosses reflecting in the water, and the sound of ancient hymns in the mountain air is genuinely overwhelming.</p><p>Beyond the baptism ceremony, Timkat features extraordinary liturgical music performances called <em>mezmur</em>, traditional warrior dances with ornate shields and spears, and enormous communal feasts of <em>injera</em> (sourdough flatbread), <em>tibs</em> (grilled meat), and <em>tej</em> (honey wine). The festival draws tens of thousands of pilgrims from across Ethiopia and from diaspora communities in the United States, Europe, and the Middle East. For Ethiopian Orthodox Christians — one of the oldest Christian communities in the world, tracing their conversion to the 4th century CE — Timkat is the most spiritually charged moment in the annual cycle.</p>"},
    ]},
    "Nigeria": {flag:"🇳🇬", festivals:[
      {icon:"🥁",name:"Osun-Osogbo Sacred Forest Festival",month:"August",tags:["UNESCO","Yoruba","Sacred","Ancient"],
       detail:"<p>The Osun-Osogbo Festival — held annually in the Sacred Grove of the Osun River in Osogbo, Osun State, southwestern Nigeria — is one of West Africa's most important and internationally recognised traditional festivals, drawing worshippers and visitors from across Nigeria, the African diaspora, and over 40 countries worldwide. The festival honours Osun, the Yoruba goddess of fertility, water, love, and prosperity — one of the most widely venerated orishas (deities) in the Yoruba religious tradition. UNESCO inscribed the Osun-Osogbo Sacred Grove as a World Heritage Site in 2005.</p><p>The Sacred Grove itself is a remarkable place: a dense, ancient forest along the banks of the Osun River within the city of Osogbo, filled with shrines, sculptures, and sacred objects created by artists over centuries. The grove — roughly 75 hectares of dense tropical forest — is considered the earthly home of the goddess Osun and has been continuously maintained and worshipped at since at least the 15th century. Beginning in the 1950s, it was significantly enriched by the extraordinary artwork of Susanne Wenger (Adunni Olorisa), an Austrian-born artist who converted to Yoruba religion and spent decades creating new shrines and sculptures that blend traditional Yoruba iconography with modernist aesthetics.</p><p>The two-week festival begins with the lighting of a 500-year-old, 16-point lamp that may not be allowed to go out until the festival ends. The ceremony is performed only by the Arugba — a young virgin selected from the royal lineage of Osogbo to carry the calabash of offerings to the goddess on her head. On the climactic procession day, the Arugba — covered in white clay and wearing ceremonial dress — leads thousands of worshippers from the palace through the town to the Sacred Grove, accompanied by drums, chanting, <em>babaláwos</em> (Ifa priests), and <em>egungun</em> masquerades (ancestor spirits in elaborate costume).</p><p>The festival carries deep significance for the global Yoruba diaspora: practitioners of Candomble in Brazil, Santeria in Cuba, and Lucumi in the United States — all religions descended from enslaved Yoruba people — revere Osun as one of the most important orishas. The Osogbo festival is therefore not merely a local Nigerian event but a spiritual homecoming for millions of people in the African diaspora who have maintained Yoruba religious traditions across 400 years of dispossession. It is one of the most profound examples of cultural survival against the violence of history.</p>"},
    ]},
    "Morocco": {flag:"🇲🇦", festivals:[
      {icon:"🌹",name:"Festival of Roses – Dades Valley",month:"May",tags:["Berber","Roses","Heritage","Atlas Mountains"],
       detail:"<p>The Festival of Roses in Kelaat M'Gouna and the surrounding Dades Valley in the High Atlas Mountains of Morocco is one of North Africa's most sensory and culturally distinctive annual celebrations — a three-day festival held every May to celebrate the harvest of the Damask rose (<em>Rosa damascena</em>), the fragrant, deep-pink flower cultivated in this valley for over 2,000 years. The Dades Valley produces over 4,000 tonnes of Damask roses annually, supplying perfume houses in Grasse, France, and luxury cosmetic brands worldwide.</p><p>The Damask rose was brought to Morocco by Arab traders from Persia and Syria during the Middle Ages, and the Amazigh (Berber) communities of the valley have cultivated and harvested it ever since. The harvest itself lasts only 20–30 days each May — the delicate petals must be picked before dawn when their essential oil concentration is highest, by hand, before the heat of the day diminishes the fragrance. Entire family groups take to the rose fields at 4 AM; children, women, and men work side by side, filling canvas sacks with hundreds of kilograms of petals that will be distilled into precious rose water and attar of roses.</p><p>The festival celebrates both the harvest and the Amazigh cultural heritage of the valley's communities. Traditional music performances feature the <em>Ahwach</em> collective dance of the Atlas Berbers — a call-and-response style in which men and women stand in opposing lines, accompanied by drums and responsive chanting. A Rose Queen (<em>Princesse des Roses</em>) is elected from among the local young women and crowned in a ceremony that blends Berber and modern Moroccan traditions. The festival also includes exhibitions of local crafts — hand-woven carpets, pottery, silverwork, and leather goods from the surrounding kasbahs — and a lively market where rose water, rosewater-based cosmetics, rose jam, rose tea, and distilled attar are sold.</p><p>For visitors, the Valley of Roses in May is one of Morocco's most beautiful and aromatic experiences. The valley walls are terraced with rose gardens in full bloom — a dense, fragrant carpet of pink stretching between ancient mud-brick kasbahs and the snow-capped peaks of the High Atlas. The air smells of roses from dawn to dusk. Local families invite guests for mint tea in the shade of rose bushes. The distillation cooperatives — small artisanal operations using copper alembic stills — open their doors for demonstrations of the process that transforms one tonne of petals into approximately 300–500 grams of pure rose oil, one of the world's most expensive natural ingredients by weight.</p>"},
    ]},
    "Egypt": {flag:"🇪🇬", festivals:[
      {icon:"🎭",name:"Cairo International Film Festival",month:"November",tags:["Cinema","Arts","Historic","Africa"],
       detail:"<p>The Cairo International Film Festival (CIFF) is Africa's oldest and most prestigious film festival, founded in 1976 and accredited by the International Federation of Film Producers Associations — one of only 15 competitive film festivals in the world to hold this status alongside Cannes, Venice, and Berlin. Held annually in November in Cairo, CIFF is the premier showcase for cinema from the Arab world, Africa, and the Global South, attracting filmmakers, actors, critics, and industry professionals from over 70 countries.</p><p>Egypt has one of the world's oldest and most prolific film industries — Arabic-language cinema dates to the 1920s, and Egypt's film output, centred in Cairo's 'Hollywood of the Arab world' production ecosystem, dominated Arab screens for most of the 20th century. Stars like Omar Sharif (who won his career-defining role in Lawrence of Arabia partly through his Egyptian film reputation), Faten Hamama, and Youssef Chahine became cultural icons across the Arab-speaking world. The CIFF was founded to celebrate and promote this heritage while opening Egyptian and Arab cinema to international dialogue.</p><p>The festival's programme includes a main international competition, a special tribute section honouring major world directors and actors, retrospectives, an Arab cinema competition, a panorama of African films, and a horizon section for experimental work. Cairo's historic cinemas — some dating to the 1940s — are restored and decorated for the festival, creating a glamorous atmosphere that reconnects the city with its golden age of cinema culture. Red carpet premieres draw Egyptian film stars in elaborate gowns along streets lined with fans.</p><p>Beyond the festival itself, Cairo's cultural festival calendar is rich: the <em>Sham el-Nessim</em> (literally 'Smelling the Breeze') spring festival — one of the world's oldest festivals, dating to Pharaonic times at least 4,500 years ago — is celebrated on the Monday after Orthodox Easter with outdoor picnics, the eating of salted fish (<em>feseekh</em>), coloured eggs, and spring vegetables. It is celebrated by Egyptians of all religions — Muslim, Christian, and secular — as a purely national spring tradition that predates all of Egypt's subsequent religious histories by millennia.</p>"},
    ]},
  },
};

// Flat legacy array for backward compat
const cultureData = [];
Object.entries(cultureByCountry).forEach(([region, countries]) => {
  Object.entries(countries).forEach(([countryName, countryData]) => {
    countryData.festivals.forEach(f => {
      cultureData.push({...f, region, location: countryName, desc: f.detail.replace(/<[^>]+>/g,'').substring(0,250)});
    });
  });
});

let activeCultureRegion = 'Asia';
let activeCultureCountry = 'India';

const allCountriesByRegion = {
  "🌏 Asia": {
    "Afghanistan": ["🎊 Nowruz – Persian New Year","🕌 Eid al-Fitr","🥁 Jashn-e-Nawroz – Spring Festival","🌿 Mela Gul – Flower Festival"],
    "Armenia": ["🌸 Vardavar – Water Festival","✝️ Christmas (Jan 6)","🍇 Grape Harvest Festival","🕯️ Trndez – Fire Festival"],
    "Azerbaijan": ["🌿 Novruz – Spring Festival","🔥 Chilla – Midwinter","🎭 Baku International Arts Festival","🌺 Rose Festival of Guba"],
    "Bahrain": ["🕌 Eid al-Fitr","🎆 National Day (Dec 16)","🐎 Bahrain International Airshow","🌊 Pearl Festival"],
    "Bangladesh": ["🎨 Pohela Boishakh – Bengali New Year","🕌 Eid ul-Fitr","🎭 Baishakhi Mela","🌺 Pohela Falgun – Spring Festival"],
    "Bhutan": ["🏔️ Paro Tsechu Festival","🎭 Thimphu Tshechu","🐉 Punakha Drubchen","🌸 Rhododendron Festival"],
    "Brunei": ["🕌 Hari Raya Aidilfitri","🎆 National Day","💡 Hari Raya Lights Festival","🌙 Ramadan Night Market"],
    "Cambodia": ["💦 Water Festival (Bon Om Touk)","🎊 Khmer New Year","☸️ Pchum Ben – Ancestors' Day","🌸 Royal Ploughing Ceremony"],
    "China": ["🐉 Spring Festival – Chinese New Year","🏮 Mid-Autumn Festival","🐉 Dragon Boat Festival","🧧 Qingming – Tomb Sweeping Day","🎑 Double Ninth Festival","🌟 Lantern Festival"],
    "Cyprus": ["🌸 Anthestiria – Flower Festival","🎭 Kataklysmos – Flood Festival","🍷 Wine Festival of Limassol","✝️ Orthodox Easter"],
    "Georgia": ["🍷 Rtveli – Wine Harvest Festival","✝️ Alilo – Orthodox Christmas","🏔️ Mariamoba – Feast of the Virgin Mary","⚔️ Tbilisoba – Tbilisi City Day"],
    "India": ["🪔 Diwali – Festival of Lights","🎨 Holi – Festival of Colours","🐘 Navratri & Durga Puja","🏮 Pongal – Harvest Festival","🎭 Onam – Kerala Harvest Festival","🕌 Eid ul-Fitr","🎊 Baisakhi – Punjabi New Year","🎪 Pushkar Camel Fair"],
    "Indonesia": ["🌋 Nyepi – Bali Day of Silence","🎭 Batik Day","🏮 Waisak – Buddha's Birthday","🌺 Baliem Valley Festival","🎊 Lebaran – Eid al-Fitr"],
    "Iran": ["🌿 Nowruz – Persian New Year","🔥 Chaharshanbe Suri – Fire Festival","🎭 Sizdah Bedar – Nature Day","🕌 Eid al-Fitr"],
    "Iraq": ["🕌 Eid al-Fitr","🌿 Nowruz","🏺 Babylon Festival","🎭 Baghdad International Book Fair"],
    "Israel": ["🕯️ Hanukkah","🌸 Purim","🍞 Passover (Pesach)","🎺 Rosh Hashanah – Jewish New Year","🕍 Yom Kippur"],
    "Japan": ["🌸 Hanami – Cherry Blossom Festival","🎋 Tanabata – Star Festival","🥁 Obon Festival","🏮 Sapporo Snow Festival","🎭 Awa Odori Dance Festival","🦊 Inari Fox Festival"],
    "Jordan": ["🌹 Jerash Festival","🕌 Eid al-Fitr","🏺 Wadi Rum Adventure Festival","🎭 Amman International Film Festival"],
    "Kazakhstan": ["🌿 Nauryz – Spring New Year","🏹 Altybaqan – Swing Festival","🐴 Kokpar – Horseback Festival","🎭 Astana Day"],
    "Kuwait": ["🕌 Eid al-Fitr","🎆 National Day (Feb 25)","🌙 Hala February Festival","🎭 Kuwait International Film Festival"],
    "Kyrgyzstan": ["🐴 Nomad Games","🌿 Nooruz – New Year","🏔️ At Chabysh – Horse Racing","🎭 Manas Epic Festival"],
    "Laos": ["💦 Pi Mai – Lao New Year (Water Festival)","🏮 Boun Ok Phansa – End of Buddhist Lent","🐟 Boun Bang Fai – Rocket Festival","☸️ Boun Pha Wet – That Luang Festival"],
    "Lebanon": ["🌹 Byblos International Festival","🎭 Baalbeck International Festival","🕌 Eid al-Fitr","🌸 Ehden Flower Festival"],
    "Malaysia": ["🌺 Thaipusam","🎭 Hari Merdeka – Independence Day","🕌 Hari Raya Aidilfitri","🐲 George Town Festival","🎊 Gawai Dayak – Harvest Festival"],
    "Maldives": ["🌊 Eid al-Fitr","🎆 Independence Day (Jul 26)","🐠 Maldives International Surfing Competition","🌙 Kuda Eid – Feast Day"],
    "Mongolia": ["🏹 Naadam Festival","🌿 Tsagaan Sar – White Moon New Year","🐎 Mongolian Horse Racing","🎭 Ice Sculpture Festival"],
    "Myanmar": ["💦 Thingyan – Water Festival","🕯️ Thadingyut – Festival of Lights","🎭 Htamane Festival","☸️ Shwedagon Pagoda Festival"],
    "Nepal": ["🗻 Indra Jatra – Kumari Festival","🪔 Tihar – Festival of Lights","🥁 Dashain – Goddess Durga Festival","🌸 Bisket Jatra – New Year Festival"],
    "North Korea": ["🎆 Foundation Day (Oct 3)","🌸 Kim Il-sung's Birthday (Apr 15)","⭐ Arirang Mass Games","🎭 Pyongyang Film Festival"],
    "Oman": ["🕌 Eid al-Fitr","🎭 Muscat Festival","🌹 Salalah Tourism Festival","🐪 Al-Kamil Traditional Festival"],
    "Pakistan": ["🕌 Eid ul-Fitr","🎊 Basant – Kite Festival","🌸 Jashan-e-Baharan – Spring Festival","🎭 Lok Mela – Folk Festival"],
    "Palestine": ["🌿 Olive Harvest Festival","🕌 Eid al-Fitr","🎭 Ramallah Dance Festival","🌸 Christmas in Bethlehem"],
    "Philippines": ["🎉 Sinulog Festival","🌺 Ati-Atihan Festival","🎨 Pahiyas Festival","💦 MassKara Festival","🎊 Panagbenga – Flower Festival"],
    "Qatar": ["🕌 Eid al-Fitr","🎆 National Day (Dec 18)","🏺 Qatar International Food Festival","🎭 Ajyal Film Festival"],
    "Saudi Arabia": ["🕌 Eid al-Fitr","🐪 Janadriyah Cultural Festival","🎆 Saudi National Day","🌙 Ramadan Nights Festival"],
    "Singapore": ["🎊 Chinese New Year","🪔 Deepavali","🎭 Singapore International Festival of Arts","💡 Singapore Night Festival","🌺 Thaipusam"],
    "South Korea": ["🎑 Chuseok – Korean Thanksgiving","🌸 Yeouido Cherry Blossom Festival","🥁 Boryeong Mud Festival","🔥 Jeongwol Daeboreum – Lantern Festival","🎭 Busan International Film Festival"],
    "Sri Lanka": ["🐘 Esala Perahera – Kandy Parade","🌊 Vel Festival","☸️ Vesak – Buddha's Birthday","🎊 Sinhala Tamil New Year"],
    "Syria": ["🕌 Eid al-Fitr","🌿 Nowruz","🌹 Damascus Rose Festival","🎭 Silk Road Festival"],
    "Taiwan": ["🏮 Pingxi Sky Lantern Festival","🐲 Dragon Boat Festival","🎊 Mid-Autumn Moon Festival","🎭 Taiwan Lantern Festival","🎇 Salt Firecracker Festival"],
    "Tajikistan": ["🌿 Navruz – New Year","🎭 Sada – Fire Festival","🏺 Nowruz Art Festival","🌸 Guli Surkh – Red Flower Festival"],
    "Thailand": ["💦 Songkran – Water Festival","🕯️ Yi Peng – Lantern Festival","🏮 Loy Krathong","🎭 Phi Ta Khon – Ghost Festival","🏝️ Full Moon Party"],
    "Timor-Leste": ["🎆 Independence Day (May 20)","🌾 Loro Sae Harvest Festival","🎭 Timorese Arts Festival","🕊️ Santa Cruz Massacre Commemoration"],
    "Turkey": ["🎭 Camel Wrestling Festival","🌷 Istanbul Tulip Festival","🥁 Kirkpinar Oil Wrestling","🎪 International Istanbul Film Festival","🕌 Eid al-Fitr"],
    "Turkmenistan": ["🌿 Nowruz","🐴 Horse Festival","🍈 Melon Festival","🎆 Independence Day"],
    "UAE": ["🕌 Eid al-Fitr","🐪 Al Dhafra Festival","🎆 UAE National Day","🎭 Abu Dhabi Film Festival","🏺 Dubai Shopping Festival"],
    "Uzbekistan": ["🌿 Navruz – Spring New Year","🎭 Silk Road Festival","🍇 Grape Harvest Festival","🏺 Sharq Taronalari – Eastern Music Festival"],
    "Vietnam": ["🎊 Tết – Vietnamese New Year","🏮 Hội An Lantern Festival","🥁 Hue Festival","💦 Nước – Water Puppet Festival","🎆 National Day"],
    "Yemen": ["🕌 Eid al-Fitr","🌿 Spring Festival","🎭 Sanaa Traditional Arts Festival","🌾 Hadhramaut Harvest Festival"],
  },
  "🌍 Europe": {
    "Albania": ["🎊 Dita e Verës – Summer Day (Mar 14)","🎭 Gjirokastër National Folklore Festival","🌊 Albanian Riviera Beach Festival","✝️ Orthodox Easter"],
    "Andorra": ["🎊 Meritxell Day (Sep 8)","🎄 Christmas Market","🎭 Andorra Theater Festival","🌨️ Snow Festival"],
    "Austria": ["🎼 Salzburg Festival","🎄 Christmas Markets (Christkindlmarkt)","🥁 Vienna Opera Ball","🌸 Spring Festival in Vienna","🏔️ Almabtrieb – Alpine Cattle Drive"],
    "Belarus": ["🌸 Kupalle – Midsummer Festival","🎼 Slavianski Bazaar Festival","🎄 Christmas (Jan 7)","🌿 Maslenitsa – Pancake Week"],
    "Belgium": ["🎭 Gent Festival","🍺 Belgian Beer Weekend","🎪 Tomorrowland Music Festival","🎨 Ommegang Pageant","🌸 Ghent Floralies"],
    "Bosnia & Herzegovina": ["🌹 Sarajevo Film Festival","🎭 MESS Theatre Festival","🎄 Christmas in Sarajevo","🌿 Banja Luka Beer Festival"],
    "Bulgaria": ["🌹 Rose Festival of Kazanlak","🔥 Kukeri – Fire & Mask Festival","🌿 Baba Marta – Spring Festival","🎭 Sofia Film Festival"],
    "Croatia": ["🎭 Dubrovnik Summer Festival","💃 Sinjska Alka – Knight Tournament","🎄 Advent in Zagreb","🌊 Ultra Europe Music Festival"],
    "Czech Republic": ["🍺 Czech Beer Festival","🎄 Prague Christmas Markets","🎭 Prague Spring Music Festival","🌸 Prague Carnival"],
    "Denmark": ["🎡 Tivoli Festival","🎵 Roskilde Music Festival","🎄 Christmas Markets","🌊 Copenhagen Jazz Festival","🔥 Sankt Hans – Midsummer Eve"],
    "Estonia": ["🎼 Estonian Song Festival","🔥 Jaanipäev – Midsummer Bonfire","🎭 Tallinn Black Nights Film Festival","🌿 Mardi Päev – Earth Day"],
    "Finland": ["🎄 Christmas in Lapland","🔥 Juhannus – Midsummer","🎵 Ruisrock Music Festival","🎭 Savonlinna Opera Festival","❄️ Arctic Snow Festival"],
    "France": ["🎵 Fête de la Musique","💃 Bastille Day (Jul 14)","🎭 Cannes Film Festival","🎡 Nice Carnival","🍷 Bordeaux Wine Festival"],
    "Germany": ["🍺 Oktoberfest","🎄 Weihnachtsmarkt – Christmas Markets","🎵 Bayreuth Wagner Festival","🎭 Berlin International Film Festival","🔥 Karneval – Cologne Carnival"],
    "Greece": ["💃 Apokries – Greek Carnival","🕍 Orthodox Easter (Anastasi)","🎭 Athens Epidaurus Festival","🍷 Wine & Spirits Festival","🌊 Hydra Festival"],
    "Hungary": ["🌷 Budapest Spring Festival","🎪 Sziget Music Festival","🍷 Budapest Wine Festival","🎭 Hungarian State Opera Season","🌊 Balaton Sound Festival"],
    "Iceland": ["❄️ Þorrablót – Midwinter Feast","🎵 Iceland Airwaves Music Festival","🌊 Reykjavik Arts Festival","🔥 Bonfires on New Year","🌈 Reykjavik Pride"],
    "Ireland": ["🍀 St. Patrick's Day","🎭 Galway Arts Festival","🎵 Fleadh Cheoil – Traditional Music Festival","🎪 Electric Picnic Festival","🌊 Wren Day"],
    "Italy": ["🎭 Venice Carnival","🍕 Napoli Pizza Festival","🏆 Palio di Siena – Horse Race","🔥 Ferragosto (Aug 15)","🎵 Sanremo Music Festival","🌸 Infiorata – Flower Carpets"],
    "Kosovo": ["🎭 Dokufest – Documentary Film Festival","🌸 International Women's Day","🎆 Independence Day (Feb 17)","🎵 Pristina Jazz Festival"],
    "Latvia": ["🔥 Jāņi – Midsummer Festival","🎼 Latvian Song & Dance Celebration","🎄 Christmas","🌊 Riga City Festival","🌿 Meteni – Winter Festival"],
    "Liechtenstein": ["🎆 National Day (Aug 15)","🍷 Wine Festival","🎄 Christmas Market","⛷️ Winter Sports Festival"],
    "Lithuania": ["🌿 Užgavėnės – Pancake Festival","🔥 Rasos – Midsummer","🎼 Vilnius Jazz Festival","🎭 Vilnius Film Festival"],
    "Luxembourg": ["🌺 Echternach Dancing Procession","🎄 Christmas Market","🎆 National Day (Jun 23)","🍷 Moselle Wine Festival"],
    "Malta": ["🎉 Carnival of Malta","✝️ Mnarja – Harvest Festival","🎭 Malta International Arts Festival","🌊 St. Paul's Shipwreck Feast"],
    "Moldova": ["🍷 Wine Festival of Moldova","🌸 Mărțișor – Spring Celebration","🎭 Martisor Folk Festival","🌿 Hramul – Village Day"],
    "Monaco": ["🏎️ Monaco Grand Prix","🎭 Monte-Carlo Opera Season","🎄 Christmas Circus Festival","🎆 National Day (Nov 19)"],
    "Montenegro": ["🎭 Mimosa Festival","🌊 Petrovac Sea Festival","🎆 Statehood Day","🎸 Sea Dance Music Festival"],
    "Netherlands": ["🌷 Keukenhof – Tulip Festival","🧡 King's Day (Koningsdag)","🎵 North Sea Jazz Festival","🎄 Sinterklaas","🌊 Sail Amsterdam"],
    "North Macedonia": ["🎭 Ohrid Summer Festival","🌸 Strumica Carnival","🎆 Independence Day","🎵 Skopje Jazz Festival"],
    "Norway": ["🔥 St. Hans – Midsummer Bonfire","🎵 Bergen International Festival","🏔️ Constitution Day (May 17)","❄️ Tromsø Arctic Race","🌊 Norwegian Wood Festival"],
    "Poland": ["🌊 Drowning of Marzanna – Spring","🎭 Wrocław Good Beer Festival","🎄 Wigilia – Christmas Eve","🌿 Kraków Film Festival","🎪 Pol'and'Rock Festival"],
    "Portugal": ["🎊 Festa de São João – Porto","🌸 Carnival of Torres Vedras","🐟 Sardine Festival of Lisbon","🎭 Rock in Rio Lisboa"],
    "Romania": ["🌸 Mărțișor – Spring Festival","🎪 Sibiu International Theatre Festival","🌿 Sânziene – Midsummer","🎭 TIFF Cluj Film Festival"],
    "Russia": ["⛄ Maslenitsa – Pancake Week","🌿 Ivan Kupala – Midsummer","🎄 Christmas (Jan 7)","🎵 White Nights Festival St. Petersburg","🎆 Victory Day (May 9)"],
    "San Marino": ["🎆 Founding Day (Sep 3)","🏰 Medieval Days Festival","🎄 Christmas","🎪 San Marino Grand Prix"],
    "Serbia": ["🎵 EXIT Music Festival","🌿 Guca Trumpet Festival","🎭 BITEF Theatre Festival","🌊 Belgrade Beer Festival"],
    "Slovakia": ["🌿 Fasiangy – Carnival","🍷 Pezinok Wine Festival","🎭 Bratislava Music Festival","🌸 Východná Folklore Festival"],
    "Slovenia": ["🔥 Kurentovanje Carnival","🌸 Flower Festival Ljubljana","🎵 Ana Desetnica Street Theatre","🍷 Slovenian Wine Festival"],
    "Spain": ["🍅 La Tomatina","🔥 Las Fallas – Festival of Fire","💃 Feria de Abril – Seville","🏃 San Fermín – Running of the Bulls","🎭 Semana Santa – Holy Week","🎪 Carnaval de Cádiz"],
    "Sweden": ["🔥 Midsommar – Midsummer","🎄 Lucia Day (Dec 13)","🎵 Sweden Rock Festival","🦞 Kräftskiva – Crayfish Party","🌸 Walpurgis Night"],
    "Switzerland": ["🐻 Zibelemärit – Onion Market","🎭 Montreux Jazz Festival","🎄 Basel Christmas Market","🔥 Sechseläuten – Spring Festival","🌸 Fête des Vignerons"],
    "Ukraine": ["🌿 Ivan Kupala – Midsummer","🌸 Malanka – New Year (Jan 13)","🎭 Molodist International Film Festival","🥁 Atlas Weekend Music Festival"],
    "United Kingdom": ["🎪 Edinburgh Festival Fringe","🌊 Up Helly Aa – Viking Fire Festival","🎵 Glastonbury Music Festival","🏇 Royal Ascot","🎭 Notting Hill Carnival","🌸 Chelsea Flower Show"],
    "Vatican City": ["✝️ Easter Sunday at St. Peter's Square","🕊️ Christmas Eve Mass","✝️ Corpus Christi","🎆 Feast of Saints Peter & Paul"],
  },
  "🌎 Americas": {
    "Antigua & Barbuda": ["🎊 Antigua Carnival","🌊 Sailing Week","🎭 Antigua Literary Festival","🐠 Jolly Harbour Water Sports"],
    "Argentina": ["🥩 Vendimia – Wine Harvest Festival","💃 Buenos Aires Tango Festival","🎉 Carnival of Gualeguaychú","🌿 Cosquín Folklore Festival","🐂 Jesús María Rodeo Festival"],
    "Bahamas": ["🥁 Junkanoo Festival","🌊 Bahamas Film Festival","🐠 Bahamas Carnival","🎉 Fox Hill Day"],
    "Barbados": ["🎊 Crop Over Festival","🌊 Barbados Food & Rum Festival","🎭 Holders Season Arts Festival","🌺 Barbados Jazz Festival"],
    "Belize": ["🌿 Garifuna Settlement Day","🎊 September Celebrations","🦋 Cacao Festival","🎭 San Pedro Lobster Festival"],
    "Bolivia": ["🌊 Oruro Carnival","☀️ Inti Raymi – Festival of the Sun","🔥 Alasitas – Miniatures Festival","🌿 Fiesta de la Virgen de Urkupiña"],
    "Brazil": ["🎭 Rio Carnival","💀 Festa Junina – June Festival","🥁 Salvador Carnival","🌊 Bumba Meu Boi Festival","🎵 Rock in Rio"],
    "Canada": ["❄️ Quebec Winter Carnival","🎪 Calgary Stampede","🎵 Montreal Jazz Festival","🌹 Canadian Tulip Festival","🎆 Canada Day (Jul 1)"],
    "Chile": ["🎊 Fiesta de la Tirana","🌾 Vendimia – Wine Harvest","🎭 Santiago a Mil Festival","🐂 Rodeo Nacional Chileno","🌿 Tapati Rapa Nui – Easter Island Festival"],
    "Colombia": ["🌺 Carnaval de Barranquilla","🎭 Festival de Teatro de Bogotá","☕ Feria de Manizales","🌸 Festival de las Flores – Medellín","🎵 Rock al Parque"],
    "Costa Rica": ["☕ Coffee Harvest Festival","🐢 Turtle Festival","🎭 Festival Internacional de las Artes","🎊 Palmares Festival"],
    "Cuba": ["💃 Havana Carnival","🎵 Jazz Plaza Festival Havana","🎭 Havana International Film Festival","🥁 Festival del Caribe"],
    "Dominican Republic": ["🎊 Dominican Carnival","🎵 Merengue Festival","🌊 Cabarete Race Week","🎭 Santo Domingo Colonial City Festival"],
    "Ecuador": ["🌺 Inti Raymi – Festival of the Sun","🎊 Día de los Difuntos","🎭 Quito Festival (Dec)","🐉 Carnaval de Guaranda"],
    "El Salvador": ["🌺 Semana Santa","🎊 Fiestas Agostinas – August Festival","☕ Coffee Harvest Festival","🎭 Festival Permanente de la Cultura"],
    "Grenada": ["🎊 Grenada Carnival (Spicemas)","🌊 Woburn Crab Festival","🍫 Chocolate Festival","🎵 Jazz & Blues Festival"],
    "Guatemala": ["🎪 Barriletes Gigantes – Giant Kite Festival","🌺 Semana Santa","🎭 Rabin Ajau – Beauty Queen Festival","🌿 Día de la Raza"],
    "Guyana": ["🎊 Mashramani – Republic Day","🌺 Diwali","🎭 Guyana Film Festival","🌿 Amerindian Heritage Month"],
    "Haiti": ["🎊 Kanaval – Port-au-Prince Carnival","🥁 Jacmel Arts Festival","🌺 Fête Champêtre","🌿 Haiti Jazz Festival"],
    "Honduras": ["🎊 Feria Isidra de La Ceiba","🌺 Semana Santa","🎭 Festival Nacional de Folklore","🌿 Día de las Américas"],
    "Jamaica": ["🎵 Reggae Sumfest","🎊 Jamaica Carnival","🏃 Independence Day (Aug 6)","🌺 Jonkunnu Festival"],
    "Mexico": ["💀 Día de los Muertos","🎊 Guelaguetza – Oaxaca Dance Festival","🎭 Cervantino International Festival","🌺 Carnival of Mazatlán","🎪 Night of the Radishes – Noche de Rábanos"],
    "Nicaragua": ["🎊 La Purísima – Virgin Mary Festival","🎭 Festival del Güegüense","🌺 Semana Santa","🎪 Masaya Carnival"],
    "Panama": ["🎊 Carnival of Panama","💃 Festival del Tamborito","🌿 Festival de La Mejorana","🎆 Independence Day (Nov 3)"],
    "Paraguay": ["🎊 Carnival of Encarnación","🎵 Festival Nacional del Arpa","🌺 Caacupé Pilgrimage","🌿 Día de la Tradición"],
    "Peru": ["☀️ Inti Raymi – Festival of the Sun","🌺 Fiesta de la Candelaria","🎭 Carnaval de Cajamarca","🎪 Festival de la Vendimia – Wine","🐦 Wiphala Festival"],
    "Saint Kitts & Nevis": ["🎊 Sugar Mas Carnival","🌊 Nevis Triathlon","🎭 Nevis Heritage Village","🎵 St. Kitts Music Festival"],
    "Saint Lucia": ["🎊 Saint Lucia Jazz Festival","🌺 La Rose & La Marguerite Festivals","🎭 Saint Lucia Carnival","🌊 Jounen Kwéyòl – Creole Day"],
    "Saint Vincent & Grenadines": ["🎊 Vincy Mas Carnival","🌊 Bequia Easter Regatta","🎵 Nine Mornings Festival","🌺 Heroes' Day"],
    "Suriname": ["🎊 Phagwa – Holi","🌺 Diwali","🎊 Owru Yari – Surinamese New Year","🎭 Suriname Film Festival"],
    "Trinidad & Tobago": ["🎊 Trinidad Carnival","🥁 Panorama Steelband Festival","🌺 Hosay Festival","🎵 Tobago Jazz Experience"],
    "United States": ["🎠 Mardi Gras – New Orleans","🎪 Burning Man","🎵 Coachella","🎆 Fourth of July","🎃 Halloween","🦃 Thanksgiving"],
    "Uruguay": ["🎊 Carnival of Uruguay (world's longest)","🎵 Montevideo International Jazz Festival","🌿 Semana Criolla – Gaucho Week","🎭 Festival Cinema Latinoamericano"],
    "Venezuela": ["🎊 Carnival of El Callao","🎭 Diablos Danzantes – Dancing Devils","🌺 Festival de la Virgen de la Chiquinquirá","🥁 Festival de Música Llanera"],
  },
  "🌍 Africa": {
    "Algeria": ["🌿 Yennayer – Amazigh New Year (Jan 12)","🎭 Timgad International Music Festival","🐪 Tamanrasset Camel Festival","🕌 Eid al-Fitr"],
    "Angola": ["🎊 Luanda Carnival","🎵 Luanda Festival de Musica","🎆 Independence Day (Nov 11)","🌿 Harvest Festival"],
    "Benin": ["🎭 Voodoo Festival (Fête du Vodoun)","🌺 Gelede Mask Festival","🎆 Independence Day","🥁 Nuit des Rois – Night of Kings"],
    "Botswana": ["🎊 Maitisong Festival","🦁 Kuru Dance Festival","🎭 Botswana Film Festival","🎆 Independence Day"],
    "Burkina Faso": ["🎭 FESPACO – Pan-African Film Festival","🥁 Woud-Nooma – Harvest Festival","🌺 Mask Festival of the Bobo","🌿 Fête du Dipri"],
    "Burundi": ["🥁 Intore Dance Festival","🎆 Independence Day (Jul 1)","🌺 Umuganura – Harvest Festival","🎭 Lake Tanganyika Festival"],
    "Cameroon": ["🎊 Ngondo Festival","🌺 Ngouon – Bamoun Sultanate Festival","🎭 Festival de Jazz de Yaoundé","🎆 National Day (May 20)"],
    "Cape Verde": ["🎵 Baía das Gatas Music Festival","🎊 Carnival of Mindelo","🌊 Morna Festival","🎆 Independence Day"],
    "Central African Republic": ["🎆 Independence Day (Aug 13)","🌿 Harvest Festivals","🎭 Traditional Dance Festivals","🥁 Aka Polyphonic Singing"],
    "Chad": ["🐪 Sahara Camel Festival","🕌 Eid al-Fitr","🎆 Independence Day (Aug 11)","🌿 Gérewol Wodaabe Festival"],
    "Comoros": ["🕌 Eid al-Fitr","🌺 Grand Mariage – Traditional Wedding Festival","🎭 Comorian Cultural Festival","🎆 Independence Day"],
    "Dem. Rep. Congo": ["🥁 Kwanza – Traditional Harvest","🎵 Amani Festival","🎆 Independence Day (Jun 30)","🎭 Congo Jazz Festival"],
    "Djibouti": ["🕌 Eid al-Fitr","🎆 Independence Day (Jun 27)","🌊 Red Sea Festival","🐪 Camel Festival"],
    "Egypt": ["🎊 Sham el-Nessim – Spring Festival","🕌 Eid al-Fitr","🎭 Cairo International Film Festival","🌺 Abu Simbel Sun Festival"],
    "Equatorial Guinea": ["🎊 Ibola Festival","🎆 Independence Day (Oct 12)","🌺 Luba Festival","🎭 Bata Carnival"],
    "Eritrea": ["✝️ Meskel – Finding of the True Cross","🎆 Independence Day (May 24)","🌿 Eid al-Fitr","🎭 Asmara Cultural Festival"],
    "Ethiopia": ["✝️ Timkat – Ethiopian Epiphany","✝️ Meskel – Finding of the True Cross","🎊 Ethiopian New Year (Enkutatash)","🏃 Adwa Victory Celebration","☕ Ethiopian Coffee Ceremony Festival"],
    "Gabon": ["🎭 Raponda Walker Cultural Festival","🎆 Independence Day (Aug 17)","🥁 Bwiti Ceremony","🌿 Ngil Mask Festival"],
    "Gambia": ["🌺 Roots Homecoming Festival","🎵 International Roots Festival","🕌 Eid al-Fitr","🎆 Independence Day"],
    "Ghana": ["⚓ Homowo – Harvest Festival","🛡️ Odwira – Purification Festival","🎊 Panafest – Pan-African Festival","🎆 Independence Day (Mar 6)","🌺 Chale Wote Street Arts Festival"],
    "Guinea": ["🥁 Djembe Festival","🎆 Independence Day (Oct 2)","🕌 Eid al-Fitr","🌿 Harvest Festival"],
    "Guinea-Bissau": ["🎊 Carnival of Bissau","🕌 Eid al-Fitr","🎆 Independence Day (Sep 24)","🌿 Fanado – Coming of Age Ritual"],
    "Ivory Coast (Côte d'Ivoire)": ["🎭 MASA – African Arts Market","🎵 Abidjan Jazz Festival","🌺 Fête du Dipri","🎆 Independence Day (Aug 7)"],
    "Kenya": ["🐃 Maasai Mara Migration Festival","🎵 Koroga Music Festival","🌊 Lamu Cultural Festival","🌺 Mombasa Carnival","🎆 Jamhuri Day (Dec 12)"],
    "Lesotho": ["🎪 Morija Arts & Cultural Festival","🏇 Maletsunyane Falls Festival","🎆 Independence Day (Oct 4)","🎭 Ha Baroana Rock Art Festival"],
    "Liberia": ["🎊 Poro & Sande Society Initiation","🎆 Independence Day (Jul 26)","🌿 Quiwi Festival","🎵 Liberia Music Festival"],
    "Libya": ["🕌 Eid al-Fitr","🌿 Ghadames Date Festival","🏺 Leptis Magna Heritage Festival","🎆 Revolution Day"],
    "Madagascar": ["🌿 Famadihana – Turning of the Bones","🎊 Alahamady Be – Malagasy New Year","🎵 Madajazzcar Festival","🌺 Donia Music Festival"],
    "Malawi": ["🌺 Lake of Stars Music Festival","🎆 Independence Day (Jul 6)","🥁 Kulamba Ceremony","🌿 Gule Wamkulu Mask Festival"],
    "Mali": ["🎵 Festival in the Desert (Timbuktu)","🐪 Dégal Kolatangal – Cattle Festival","🎭 Bogolan Festival","🕌 Eid al-Fitr"],
    "Mauritania": ["🕌 Eid al-Fitr","🐪 Camel Racing Festival","🌿 Nomadic Heritage Festival","🎭 Nouakchott Cultural Days"],
    "Mauritius": ["🪔 Diwali","🎊 Chinese Spring Festival","🌊 Cavadee Festival","🎭 Port Louis Arts Festival","🌺 Teemeedee – Fire Walking"],
    "Morocco": ["🌹 Festival of Roses – Dades Valley","🎵 Gnawa Music Festival of Essaouira","🎭 Marrakech International Film Festival","🐪 Imilchil Marriage Festival","🎊 Fantasia – Tbourida Festival"],
    "Mozambique": ["🎵 Azgo Music Festival","🎆 Independence Day (Jun 25)","🌊 Ilha de Mozambique Festival","🎭 Maputo Film Festival"],
    "Namibia": ["🎊 Windhoek Carnival","🦁 Ai-//Ais Hot Springs Festival","🎭 Bush Cinema Festival","🎆 Independence Day (Mar 21)"],
    "Niger": ["🐪 Cure Salée – Nomad Salt Cure Festival","🎭 Gérewol Wodaabe Beauty Contest","🕌 Eid al-Fitr","🌿 Agadez Camel Festival"],
    "Nigeria": ["🥁 Osun-Osogbo Sacred Grove Festival","🎊 Calabar Carnival","🌺 Eyo Masquerade Festival","🎭 Lagos International Film Festival","🌾 New Yam Festival – Igbo"],
    "Rwanda": ["🌿 Kwita Izina – Gorilla Naming Ceremony","🎆 Liberation Day (Jul 4)","🎵 Kigali Up Festival","🎭 Ubumuntu Arts Festival"],
    "São Tomé & Príncipe": ["🎊 Carnival","🎆 Independence Day (Jul 12)","🌺 Chocolate Festival","🌊 Atlantic Festival"],
    "Senegal": ["🥁 Saint-Louis Jazz Festival","🎊 Dakar Biennale (Dak'Art)","🕌 Grand Magal of Touba","🌊 Dakar Rally","🌺 Fanal Lantern Festival"],
    "Sierra Leone": ["🎊 Sierra Leone Carnival","🌺 Bundu Initiation Ceremony","🎆 Independence Day (Apr 27)","🎵 Freetown Music Festival"],
    "Somalia": ["🕌 Eid al-Fitr","🌿 Dab-shid – Somali New Year","🎆 Foundation Day","🌊 Coastal Cultural Festival"],
    "South Africa": ["🎊 Cape Town Carnival","🎵 Cape Town Jazz Festival","🌺 Zulu Reed Dance (Umkhosi Womhlanga)","🍷 Franschhoek Cap Classique Festival","🌿 Hermanus Whale Festival"],
    "South Sudan": ["🎆 Independence Day (Jul 9)","🌿 Dinka Cattle Festival","🥁 Mbororo Cattle Festival","🎭 Juba Cultural Festival"],
    "Sudan": ["🕌 Eid al-Fitr","🌿 Sham el-Nessim","🎭 Khartoum International Film Festival","🐪 Camel Racing Festival"],
    "Tanzania": ["🎵 Sauti za Busara – Music Festival","🌊 Zanzibar International Film Festival","🎊 Nane Nane – Farmers' Day","🌺 Kilimanjaro Marathon","🥁 Mwaka Kogwa – Shirazi New Year"],
    "Togo": ["🎭 Evala Wrestling Festival","🌺 Voodoo Festival","🎆 Independence Day (Apr 27)","🥁 Akpema – Girls' Initiation"],
    "Tunisia": ["🎭 Carthage International Festival","🌹 Rose Festival","🕌 Eid al-Fitr","🎵 Tabarka Jazz Festival","🌊 Dougga Roman Festival"],
    "Uganda": ["🎊 Imbalu Circumcision Festival","🌿 Kwanjula – Traditional Wedding","🎆 Independence Day (Oct 9)","🎭 Bayimba Music Festival"],
    "Zambia": ["🌿 Kuomboka Ceremony","🥁 Kulamba Traditional Ceremony","🎆 Independence Day (Oct 24)","🎵 Lusaka Music Festival"],
    "Zimbabwe": ["🥁 Jikinya Dance Festival","🌺 Jerusarema Dance Festival","🎆 Independence Day (Apr 18)","🌊 Victoria Falls Carnival"],
  },
  "🌏 Oceania": {
    "Australia": ["🎡 Sydney New Year's Eve Fireworks","🎪 Adelaide Fringe Festival","🎭 Melbourne International Comedy Festival","🌊 Vivid Sydney – Light Festival","🎵 Splendour in the Grass","🌿 NAIDOC Week – Indigenous Culture"],
    "Fiji": ["🌺 Fiji Bula Festival","🎊 Diwali","🎆 Independence Day (Oct 10)","🌊 Fiji International Jazz & Blues Festival"],
    "Kiribati": ["🌊 Te Maeva Nui – Independence Festival","🎆 Independence Day (Jul 12)","🐠 Fishing Festival","🎊 Gilbert Islands Cultural Festival"],
    "Marshall Islands": ["🎆 Constitution Day (May 1)","🌊 Manit Day – Cultural Festival","🐠 Fishing Tournament","🎊 Jelbon Eo – Traditional Games"],
    "Micronesia": ["🎊 Yap Day Cultural Festival","🌺 Liberation Day (Sep 11)","🐠 Reef Festival","🎆 Independence Day"],
    "Nauru": ["🎆 Independence Day (Jan 31)","🌊 Angam Day – Survival Celebration","🐠 Fishing Festival","🌺 Traditional Weaving Festival"],
    "New Zealand": ["🌿 Matariki – Māori New Year","🎪 World of Wearable Art","🎵 Rhythm & Vines Festival","🌸 Wildfoods Festival","🏉 Pasifika Festival"],
    "Palau": ["🎆 Independence Day (Oct 1)","🌊 Belau Music Festival","🐠 Coral Reef Day","🎊 Peleliu Liberation Day"],
    "Papua New Guinea": ["🎊 Goroka Show – Cultural Festival","🥁 Mount Hagen Cultural Show","🌺 Sing-Sing Festival","🎆 Independence Day (Sep 16)"],
    "Samoa": ["🌊 Teuila Tourism Festival","🎆 Independence Day (Jun 1)","🌺 Palolo Rising Festival","🥁 Slit Drum Festival"],
    "Solomon Islands": ["🥁 Independence Day Festival (Jul 7)","🌊 Honiara Day","🎊 Kastom Cultural Festival","🐠 Fishing Derby"],
    "Tonga": ["🐳 Whale Festival of Vava'u","🎊 Tonga Day (Nov 4)","🌺 Easter Festival","🥁 Royal Agricultural Show"],
    "Tuvalu": ["🌊 Independence Day (Oct 1)","🎆 National Children's Day","🌺 Fatele Dance Festival","🎊 Commonwealth Day"],
    "Vanuatu": ["🌿 Toka Dance Festival – Tanna Island","🎊 Naghol Land Diving (Pentecost)","🎆 Independence Day (Jul 30)","🌺 Vanuatu Arts Festival"],
  },
  "🌍 Middle East": {
    "Bahrain": ["🕌 Eid al-Fitr & Eid al-Adha","🎆 National Day (Dec 16)","🌙 Spring of Culture Festival","🐎 Bahrain Grand Prix"],
    "Iraq": ["🕌 Eid al-Fitr","🌿 Nowruz","🏺 Babylon International Festival","🌊 Basra Cultural Festival"],
    "Jordan": ["🌹 Jerash Festival of Culture and Arts","🕌 Eid al-Fitr","🏜️ Wadi Rum Night Concerts","🎭 Amman Arts Festival"],
    "Kuwait": ["🕌 Eid al-Fitr","🎆 National Day (Feb 25)","🌙 Hala February Festival","🌊 Kuwait Book Fair"],
    "Lebanon": ["🎭 Baalbeck International Festival","🌹 Byblos International Festival","🕌 Eid al-Fitr","🌸 Deir el-Qamar Arts Festival"],
    "Oman": ["🕌 Eid al-Fitr","🎭 Muscat Festival","🌹 Salalah Tourism Festival","🐪 Al Kamil Heritage Festival"],
    "Qatar": ["🕌 Eid al-Fitr","🎆 National Day (Dec 18)","🎭 Ajyal Film Festival","🏺 Doha Cultural Festival"],
    "Saudi Arabia": ["🕌 Eid al-Fitr & Hajj Season","🐪 Janadriyah National Heritage Festival","🎆 Saudi National Day (Sep 23)","🌙 Boulevard Riyadh Season"],
    "Syria": ["🌿 Nowruz","🕌 Eid al-Fitr","🌹 Damascus Rose Festival","🎭 Damascus International Film Festival"],
    "UAE": ["🕌 Eid al-Fitr","🎆 UAE National Day (Dec 2)","🐪 Al Dhafra Camel Festival","🏺 Dubai Shopping Festival","🎭 Abu Dhabi Film Festival"],
    "Yemen": ["🕌 Eid al-Fitr","🌊 Aden Coastal Festival","🌿 Hadramaut Harvest Festival","🎭 Sana'a Heritage Festival"],
  }
};

// Flat legacy array for search compat
Object.entries(allCountriesByRegion).forEach(function(re){ 
  Object.entries(re[1]).forEach(function(ce){
    ce[1].forEach(function(f){ cultureData.push({icon:f.split(' ')[0], name:f, location:ce[0], region:re[0], desc:f, tags:[ce[0]]}); });
  });
});

activeCultureRegion = Object.keys(allCountriesByRegion)[0];
activeCultureCountry = Object.keys(Object.values(allCountriesByRegion)[0])[0];

function renderCulture(){
  var tabsEl = document.getElementById('cultureRegionTabs');
  if(tabsEl && !tabsEl.children.length){
    Object.keys(allCountriesByRegion).forEach(function(r){
      var btn = document.createElement('button');
      btn.className = 'filter-chip' + (r===activeCultureRegion?' active-chip':'');
      btn.textContent = r;
      btn.onclick = function(){ switchCultureRegion(r,this); };
      tabsEl.appendChild(btn);
    });
  }
  _renderCultureCountryBtns();
  _renderCultureGrid();
}

function filterCultureCountries(q){
  _renderCultureCountryBtns(q ? q.toLowerCase() : '');
}

function _renderCultureCountryBtns(filter){
  var btnsEl = document.getElementById('cultureCountryBtns');
  if(!btnsEl) return;
  var countries = Object.keys(allCountriesByRegion[activeCultureRegion]||{});
  if(filter) countries = countries.filter(function(c){ return c.toLowerCase().indexOf(filter)!==-1; });
  if(countries.indexOf(activeCultureCountry)===-1) activeCultureCountry = countries[0]||'';
  btnsEl.innerHTML = countries.map(function(c){
    return '<button class="top10-tab'+(c===activeCultureCountry?' active-t10':'')+'" style="font-size:.76rem;padding:.3rem .7rem" onclick="switchCultureCountry(\''+c.replace(/'/g,"\\'").replace(/\(/g,'\\(').replace(/\)/g,'\\)')+'\',this)">'+c+'</button>';
  }).join('');
}

function _renderCultureGrid(){
  var grid = document.getElementById('cultureGrid');
  if(!grid) return;
  var country = activeCultureCountry;
  var region = activeCultureRegion;
  var festivals = (allCountriesByRegion[region]||{})[country]||[];
  if(!festivals.length){
    grid.innerHTML = '<div style="grid-column:span 2;text-align:center;padding:3rem;color:var(--text2)">No festivals found.</div>';
    return;
  }
  grid._cultFests = festivals;
  var h = '';
  festivals.forEach(function(fstr,i){
    var dash = fstr.indexOf(' – ');
    var first = dash>0 ? fstr.substring(0,dash) : fstr;
    var icon = first.trim().split(' ')[0];
    var name = first.trim().substring(icon.length+1) + (dash>0 ? ' – '+fstr.substring(dash+3).split(' – ')[0] : '');
    h += '<div class="festival-card clickable-card" data-ci="'+i+'" style="cursor:pointer">'
      +'<div class="festival-icon">'+icon+'</div>'
      +'<div class="festival-name">'+name+'</div>'
      +'<div class="festival-loc">&#128205; '+country+'</div>'
      +'<div style="margin-top:.5rem;font-size:.73rem;color:var(--text2);line-height:1.5">Click for a 500-word AI deep-dive on history, rituals, food &amp; culture.</div>'
      +'<div style="margin-top:.65rem;display:flex;align-items:center;gap:.4rem;">'
      +'<span style="background:linear-gradient(135deg,var(--accent),var(--accent4));color:#fff;border-radius:20px;padding:.22rem .75rem;font-size:.7rem;font-weight:800;">&#10024; AI Deep-Dive</span>'
      +'<span style="font-size:.65rem;color:var(--text2)">~500 words</span></div></div>';
  });
  grid.innerHTML = h;
  grid.querySelectorAll('[data-ci]').forEach(function(el){
    el.addEventListener('click', function(){
      var idx = parseInt(this.getAttribute('data-ci'));
      var fstr = grid._cultFests[idx]; if(!fstr) return;
      var dash = fstr.indexOf(' – ');
      var first = dash>0?fstr.substring(0,dash):fstr;
      var icon = first.trim().split(' ')[0];
      var name = first.trim().substring(icon.length+1)+(dash>0?' – '+fstr.substring(dash+3).split(' – ')[0]:'');
      openCultAI(icon, name, country, '');
    });
  });
}

function switchCultureRegion(region, btn){
  activeCultureRegion = region;
  activeCultureCountry = Object.keys(allCountriesByRegion[region]||{})[0]||'';
  document.querySelectorAll('#cultureRegionTabs .filter-chip').forEach(function(b){b.classList.remove('active-chip');});
  btn.classList.add('active-chip');
  var s = document.getElementById('cultureCountrySearch'); if(s) s.value='';
  _renderCultureCountryBtns();
  _renderCultureGrid();
}

function switchCultureCountry(country, btn){
  activeCultureCountry = country;
  document.querySelectorAll('#cultureCountryBtns .top10-tab').forEach(function(b){b.classList.remove('active-t10');});
  btn.classList.add('active-t10');
  _renderCultureGrid();
}

async function openCultAI(icon, festivalName, country, month){
  var overlay = document.getElementById('cultAIOverlay');
  var modal = document.getElementById('cultAIModal');
  var body = document.getElementById('cultAIBody');
  if(!overlay||!body) return;
  document.getElementById('cultAIIcon').textContent = icon;
  document.getElementById('cultAITitle').textContent = festivalName;
  document.getElementById('cultAISub').textContent = country + (month?' · '+month:'');
  body.innerHTML = '<div style="display:flex;flex-direction:column;align-items:center;padding:3rem 1rem;gap:1rem;">'
    +'<div style="width:48px;height:48px;border:4px solid var(--border);border-top-color:var(--accent);border-radius:50%;animation:spin 1s linear infinite;"></div>'
    +'<div style="font-size:.85rem;color:var(--text2);text-align:center;">Generating deep-dive on <strong>'+festivalName+'</strong>...</div></div>';
  overlay.style.display='flex'; overlay.offsetHeight;
  overlay.style.opacity='1'; modal.style.transform='scale(1)'; modal.style.opacity='1';
  try {
    var prompt = 'Write a 550-word article about the festival "'+festivalName+'" in '+country+'. Write ONLY flowing prose paragraphs. Cover: 1) Historical origins, 2) Rituals and celebrations, 3) Traditional foods, 4) Cultural significance, 5) One surprising fact. Like a vivid travel magazine article.';
    var text = await callGroq([{role:'user',content:prompt}], 900);
    var paras = text.split(/\n\n+/).filter(function(p){return p.trim();})
      .map(function(p){return '<p style="margin:0 0 .9rem 0">'+p.trim()+'</p>';}).join('');
    body.innerHTML = '<div style="font-size:.87rem;line-height:1.9;color:var(--text)">'+paras+'</div>'
      +'<div style="margin-top:1.2rem;padding:.8rem 1rem;background:var(--surface2);border:1px solid var(--border);border-radius:14px;font-size:.72rem;color:var(--text2);">'
      +'<span style="color:var(--accent4);font-weight:800;">&#10024; AI Generated</span> &mdash; Powered by Groq + Llama3</div>';
  } catch(err){
    var isKey = err.message && (err.message.indexOf('API_KEY_MISSING')!==-1||err.message.indexOf('401')!==-1||err.message.indexOf('Invalid')!==-1);
    body.innerHTML = '<div style="text-align:center;padding:2rem;">'
      +'<div style="font-size:2rem;margin-bottom:.8rem;">'+(isKey?'&#128273;':'&#9888;&#65039;')+'</div>'
      +'<div style="color:var(--accent5);font-size:.88rem;font-weight:700;margin-bottom:.5rem;">'+(isKey?'API Key Required':'Could not generate')+'</div>'
      +'<div style="color:var(--text2);font-size:.78rem;background:var(--surface2);padding:.6rem .9rem;border-radius:10px;border:1px solid var(--border);">'+(err.message||String(err))+'</div>'
      +(isKey?'<br><button onclick="closeCultAI();openApiKeyModal()" style="margin-top:.5rem;padding:.55rem 1.3rem;background:var(--accent);border:none;border-radius:10px;color:#fff;font-weight:800;cursor:pointer;">&#128273; Set API Key</button>':'')
      +'</div>';
  }
}

function closeCultAI(){
  var o=document.getElementById('cultAIOverlay'),m=document.getElementById('cultAIModal');
  if(!o)return; m.style.opacity='0'; m.style.transform='scale(.95)';
  setTimeout(function(){o.style.display='none'; o.style.opacity='0';},300);
}

function openFestivalAI(idx){ var f=cultureData[idx]; if(f) openCultAI(f.icon||'🎭',f.name,f.location||'',''); }
function filterCulture(cat,btn){ document.querySelectorAll('#cultureFilters .filter-chip').forEach(function(b){b.classList.remove('active-chip');}); if(btn)btn.classList.add('active-chip'); }


// ===== TOP 10 DATA =====
const top10Data = {
  population:[
    {rank:1,flag:"🇨🇳",name:"China",value:"1.40 Billion",pct:100},
    {rank:2,flag:"🇮🇳",name:"India",value:"1.43 Billion",pct:100},
    {rank:3,flag:"🇺🇸",name:"United States",value:"335 Million",pct:24},
    {rank:4,flag:"🇮🇩",name:"Indonesia",value:"277 Million",pct:20},
    {rank:5,flag:"🇵🇰",name:"Pakistan",value:"230 Million",pct:16},
    {rank:6,flag:"🇧🇷",name:"Brazil",value:"215 Million",pct:15},
    {rank:7,flag:"🇳🇬",name:"Nigeria",value:"213 Million",pct:15},
    {rank:8,flag:"🇧🇩",name:"Bangladesh",value:"170 Million",pct:12},
    {rank:9,flag:"🇷🇺",name:"Russia",value:"144 Million",pct:10},
    {rank:10,flag:"🇲🇽",name:"Mexico",value:"130 Million",pct:9},
  ],
  gdp:[
    {rank:1,flag:"🇺🇸",name:"United States",value:"$27.4 Trillion",pct:100},
    {rank:2,flag:"🇨🇳",name:"China",value:"$17.7 Trillion",pct:65},
    {rank:3,flag:"🇩🇪",name:"Germany",value:"$4.4 Trillion",pct:16},
    {rank:4,flag:"🇯🇵",name:"Japan",value:"$4.2 Trillion",pct:15},
    {rank:5,flag:"🇮🇳",name:"India",value:"$3.7 Trillion",pct:14},
    {rank:6,flag:"🇬🇧",name:"United Kingdom",value:"$3.1 Trillion",pct:11},
    {rank:7,flag:"🇫🇷",name:"France",value:"$3.0 Trillion",pct:11},
    {rank:8,flag:"🇧🇷",name:"Brazil",value:"$2.1 Trillion",pct:8},
    {rank:9,flag:"🇮🇹",name:"Italy",value:"$2.1 Trillion",pct:8},
    {rank:10,flag:"🇨🇦",name:"Canada",value:"$2.1 Trillion",pct:8},
  ],
  area:[
    {rank:1,flag:"🇷🇺",name:"Russia",value:"17.1 Million km²",pct:100},
    {rank:2,flag:"🇨🇦",name:"Canada",value:"10.0 Million km²",pct:58},
    {rank:3,flag:"🇺🇸",name:"United States",value:"9.8 Million km²",pct:57},
    {rank:4,flag:"🇨🇳",name:"China",value:"9.6 Million km²",pct:56},
    {rank:5,flag:"🇧🇷",name:"Brazil",value:"8.5 Million km²",pct:50},
    {rank:6,flag:"🇦🇺",name:"Australia",value:"7.7 Million km²",pct:45},
    {rank:7,flag:"🇮🇳",name:"India",value:"3.3 Million km²",pct:19},
    {rank:8,flag:"🇦🇷",name:"Argentina",value:"2.8 Million km²",pct:16},
    {rank:9,flag:"🇰🇿",name:"Kazakhstan",value:"2.7 Million km²",pct:16},
    {rank:10,flag:"🇩🇿",name:"Algeria",value:"2.4 Million km²",pct:14},
  ],
  tourism:[
    {rank:1,flag:"🇫🇷",name:"France",value:"89 Million visitors/yr",pct:100},
    {rank:2,flag:"🇪🇸",name:"Spain",value:"83 Million visitors/yr",pct:93},
    {rank:3,flag:"🇺🇸",name:"United States",value:"79 Million visitors/yr",pct:89},
    {rank:4,flag:"🇹🇷",name:"Turkey",value:"51 Million visitors/yr",pct:57},
    {rank:5,flag:"🇮🇹",name:"Italy",value:"50 Million visitors/yr",pct:56},
    {rank:6,flag:"🇲🇽",name:"Mexico",value:"42 Million visitors/yr",pct:47},
    {rank:7,flag:"🇹🇭",name:"Thailand",value:"40 Million visitors/yr",pct:45},
    {rank:8,flag:"🇩🇪",name:"Germany",value:"35 Million visitors/yr",pct:39},
    {rank:9,flag:"🇬🇧",name:"United Kingdom",value:"31 Million visitors/yr",pct:35},
    {rank:10,flag:"🇯🇵",name:"Japan",value:"31 Million visitors/yr",pct:35},
  ],
  military:[
    {rank:1,flag:"🇺🇸",name:"United States",value:"$877 Billion budget",pct:100},
    {rank:2,flag:"🇨🇳",name:"China",value:"$292 Billion budget",pct:33},
    {rank:3,flag:"🇷🇺",name:"Russia",value:"$109 Billion budget",pct:12},
    {rank:4,flag:"🇮🇳",name:"India",value:"$83.6 Billion budget",pct:10},
    {rank:5,flag:"🇸🇦",name:"Saudi Arabia",value:"$75 Billion budget",pct:9},
    {rank:6,flag:"🇬🇧",name:"United Kingdom",value:"$68.5 Billion budget",pct:8},
    {rank:7,flag:"🇩🇪",name:"Germany",value:"$66.8 Billion budget",pct:8},
    {rank:8,flag:"🇫🇷",name:"France",value:"$61.3 Billion budget",pct:7},
    {rank:9,flag:"🇰🇷",name:"South Korea",value:"$46.4 Billion budget",pct:5},
    {rank:10,flag:"🇯🇵",name:"Japan",value:"$45.4 Billion budget",pct:5},
  ],
  languages:[
    {rank:1,flag:"🇨🇳",name:"Mandarin Chinese",value:"1.1 Billion native speakers",pct:100},
    {rank:2,flag:"🇪🇸",name:"Spanish",value:"485 Million native speakers",pct:44},
    {rank:3,flag:"🇬🇧",name:"English",value:"380 Million native speakers",pct:35},
    {rank:4,flag:"🇸🇦",name:"Arabic",value:"362 Million native speakers",pct:33},
    {rank:5,flag:"🇮🇳",name:"Hindi",value:"344 Million native speakers",pct:31},
    {rank:6,flag:"🇧🇷",name:"Portuguese",value:"236 Million native speakers",pct:21},
    {rank:7,flag:"🇧🇩",name:"Bengali",value:"234 Million native speakers",pct:21},
    {rank:8,flag:"🇷🇺",name:"Russian",value:"148 Million native speakers",pct:13},
    {rank:9,flag:"🇯🇵",name:"Japanese",value:"123 Million native speakers",pct:11},
    {rank:10,flag:"🇵🇰",name:"Urdu",value:"92 Million native speakers",pct:8},
  ],
  lifeexpectancy:[
    {rank:1,flag:"🇭🇰",name:"Hong Kong",value:"85.5 years",pct:100},
    {rank:2,flag:"🇯🇵",name:"Japan",value:"84.3 years",pct:98},
    {rank:3,flag:"🇨🇭",name:"Switzerland",value:"84.0 years",pct:97},
    {rank:4,flag:"🇸🇬",name:"Singapore",value:"83.9 years",pct:97},
    {rank:5,flag:"🇮🇹",name:"Italy",value:"83.7 years",pct:97},
    {rank:6,flag:"🇸🇪",name:"Sweden",value:"83.4 years",pct:96},
    {rank:7,flag:"🇦🇺",name:"Australia",value:"83.4 years",pct:96},
    {rank:8,flag:"🇮🇸",name:"Iceland",value:"83.3 years",pct:96},
    {rank:9,flag:"🇪🇸",name:"Spain",value:"83.3 years",pct:96},
    {rank:10,flag:"🇫🇷",name:"France",value:"82.9 years",pct:95},
  ],
  renewable:[
    {rank:1,flag:"🇮🇸",name:"Iceland",value:"100% renewable energy",pct:100},
    {rank:2,flag:"🇳🇴",name:"Norway",value:"98.5% renewable energy",pct:99},
    {rank:3,flag:"🇧🇭",name:"Albania",value:"97% renewable energy",pct:97},
    {rank:4,flag:"🇧🇷",name:"Brazil",value:"83% renewable energy",pct:83},
    {rank:5,flag:"🇳🇿",name:"New Zealand",value:"80% renewable energy",pct:80},
    {rank:6,flag:"🇦🇹",name:"Austria",value:"76% renewable energy",pct:76},
    {rank:7,flag:"🇨🇦",name:"Canada",value:"67% renewable energy",pct:67},
    {rank:8,flag:"🇩🇪",name:"Germany",value:"58% renewable energy",pct:58},
    {rank:9,flag:"🇨🇳",name:"China",value:"29% renewable energy",pct:29},
    {rank:10,flag:"🇮🇳",name:"India",value:"23% renewable energy",pct:23},
  ],
  internet:[
    {rank:1,flag:"🇩🇰",name:"Denmark",value:"1,068 Mbps avg speed",pct:100},
    {rank:2,flag:"🇸🇬",name:"Singapore",value:"1,010 Mbps avg speed",pct:95},
    {rank:3,flag:"🇭🇰",name:"Hong Kong",value:"987 Mbps avg speed",pct:92},
    {rank:4,flag:"🇰🇷",name:"South Korea",value:"975 Mbps avg speed",pct:91},
    {rank:5,flag:"🇨🇭",name:"Switzerland",value:"951 Mbps avg speed",pct:89},
    {rank:6,flag:"🇳🇴",name:"Norway",value:"912 Mbps avg speed",pct:85},
    {rank:7,flag:"🇨🇦",name:"Canada",value:"886 Mbps avg speed",pct:83},
    {rank:8,flag:"🇫🇮",name:"Finland",value:"858 Mbps avg speed",pct:80},
    {rank:9,flag:"🇸🇪",name:"Sweden",value:"832 Mbps avg speed",pct:78},
    {rank:10,flag:"🇯🇵",name:"Japan",value:"801 Mbps avg speed",pct:75},
  ],
  exports:[
    {rank:1,flag:"🇨🇳",name:"China",value:"$3.59 Trillion exports",pct:100},
    {rank:2,flag:"🇺🇸",name:"United States",value:"$2.06 Trillion exports",pct:57},
    {rank:3,flag:"🇩🇪",name:"Germany",value:"$1.71 Trillion exports",pct:48},
    {rank:4,flag:"🇳🇱",name:"Netherlands",value:"$965 Billion exports",pct:27},
    {rank:5,flag:"🇯🇵",name:"Japan",value:"$920 Billion exports",pct:26},
    {rank:6,flag:"🇰🇷",name:"South Korea",value:"$683 Billion exports",pct:19},
    {rank:7,flag:"🇮🇹",name:"Italy",value:"$658 Billion exports",pct:18},
    {rank:8,flag:"🇫🇷",name:"France",value:"$638 Billion exports",pct:18},
    {rank:9,flag:"🇭🇰",name:"Hong Kong",value:"$622 Billion exports",pct:17},
    {rank:10,flag:"🇧🇪",name:"Belgium",value:"$570 Billion exports",pct:16},
  ],
  education:[
    {rank:1,flag:"🇫🇮",name:"Finland",value:"Score: 97.3 (EPI)",pct:100},
    {rank:2,flag:"🇨🇭",name:"Switzerland",value:"Score: 96.8 (EPI)",pct:100},
    {rank:3,flag:"🇺🇸",name:"United States",value:"Score: 96.5 (EPI)",pct:99},
    {rank:4,flag:"🇩🇰",name:"Denmark",value:"Score: 95.9 (EPI)",pct:99},
    {rank:5,flag:"🇸🇪",name:"Sweden",value:"Score: 95.4 (EPI)",pct:98},
    {rank:6,flag:"🇬🇧",name:"United Kingdom",value:"Score: 95.1 (EPI)",pct:98},
    {rank:7,flag:"🇸🇬",name:"Singapore",value:"Score: 94.8 (EPI)",pct:97},
    {rank:8,flag:"🇳🇱",name:"Netherlands",value:"Score: 94.5 (EPI)",pct:97},
    {rank:9,flag:"🇦🇺",name:"Australia",value:"Score: 94.0 (EPI)",pct:97},
    {rank:10,flag:"🇳🇿",name:"New Zealand",value:"Score: 93.7 (EPI)",pct:96},
  ],
  happiness:[
    {rank:1,flag:"🇫🇮",name:"Finland",value:"Score: 7.74 / 10",pct:100},
    {rank:2,flag:"🇩🇰",name:"Denmark",value:"Score: 7.58 / 10",pct:98},
    {rank:3,flag:"🇮🇸",name:"Iceland",value:"Score: 7.53 / 10",pct:97},
    {rank:4,flag:"🇸🇪",name:"Sweden",value:"Score: 7.34 / 10",pct:95},
    {rank:5,flag:"🇮🇱",name:"Israel",value:"Score: 7.34 / 10",pct:95},
    {rank:6,flag:"🇳🇱",name:"Netherlands",value:"Score: 7.32 / 10",pct:95},
    {rank:7,flag:"🇳🇴",name:"Norway",value:"Score: 7.30 / 10",pct:94},
    {rank:8,flag:"🇱🇺",name:"Luxembourg",value:"Score: 7.12 / 10",pct:92},
    {rank:9,flag:"🇨🇭",name:"Switzerland",value:"Score: 7.06 / 10",pct:91},
    {rank:10,flag:"🇦🇺",name:"Australia",value:"Score: 7.06 / 10",pct:91},
  ],
  co2:[
    {rank:1,flag:"🇨🇳",name:"China",value:"11.47 Billion tonnes CO₂",pct:100},
    {rank:2,flag:"🇺🇸",name:"United States",value:"5.01 Billion tonnes CO₂",pct:44},
    {rank:3,flag:"🇮🇳",name:"India",value:"2.70 Billion tonnes CO₂",pct:24},
    {rank:4,flag:"🇷🇺",name:"Russia",value:"1.79 Billion tonnes CO₂",pct:16},
    {rank:5,flag:"🇯🇵",name:"Japan",value:"1.07 Billion tonnes CO₂",pct:9},
    {rank:6,flag:"🇩🇪",name:"Germany",value:"675 Million tonnes CO₂",pct:6},
    {rank:7,flag:"🇮🇷",name:"Iran",value:"720 Million tonnes CO₂",pct:6},
    {rank:8,flag:"🇸🇦",name:"Saudi Arabia",value:"723 Million tonnes CO₂",pct:6},
    {rank:9,flag:"🇰🇷",name:"South Korea",value:"611 Million tonnes CO₂",pct:5},
    {rank:10,flag:"🇨🇦",name:"Canada",value:"571 Million tonnes CO₂",pct:5},
  ],
  forest:[
    {rank:1,flag:"🇷🇺",name:"Russia",value:"815 Million hectares",pct:100},
    {rank:2,flag:"🇧🇷",name:"Brazil",value:"497 Million hectares",pct:61},
    {rank:3,flag:"🇨🇦",name:"Canada",value:"347 Million hectares",pct:43},
    {rank:4,flag:"🇺🇸",name:"United States",value:"310 Million hectares",pct:38},
    {rank:5,flag:"🇨🇳",name:"China",value:"220 Million hectares",pct:27},
    {rank:6,flag:"🇦🇺",name:"Australia",value:"134 Million hectares",pct:16},
    {rank:7,flag:"🇨🇩",name:"Dem. Rep. Congo",value:"126 Million hectares",pct:15},
    {rank:8,flag:"🇮🇩",name:"Indonesia",value:"92 Million hectares",pct:11},
    {rank:9,flag:"🇵🇪",name:"Peru",value:"74 Million hectares",pct:9},
    {rank:10,flag:"🇮🇳",name:"India",value:"72 Million hectares",pct:9},
  ],
  nobel:[
    {rank:1,flag:"🇺🇸",name:"United States",value:"403 Nobel Prizes",pct:100},
    {rank:2,flag:"🇬🇧",name:"United Kingdom",value:"137 Nobel Prizes",pct:34},
    {rank:3,flag:"🇩🇪",name:"Germany",value:"115 Nobel Prizes",pct:29},
    {rank:4,flag:"🇫🇷",name:"France",value:"73 Nobel Prizes",pct:18},
    {rank:5,flag:"🇷🇺",name:"Russia / USSR",value:"57 Nobel Prizes",pct:14},
    {rank:6,flag:"🇸🇪",name:"Sweden",value:"33 Nobel Prizes",pct:8},
    {rank:7,flag:"🇯🇵",name:"Japan",value:"29 Nobel Prizes",pct:7},
    {rank:8,flag:"🇨🇭",name:"Switzerland",value:"28 Nobel Prizes",pct:7},
    {rank:9,flag:"🇨🇦",name:"Canada",value:"27 Nobel Prizes",pct:7},
    {rank:10,flag:"🇦🇹",name:"Austria",value:"23 Nobel Prizes",pct:6},
  ],
  olympics:[
    {rank:1,flag:"🇺🇸",name:"United States",value:"2,629 Total medals",pct:100},
    {rank:2,flag:"🇷🇺",name:"Russia / USSR",value:"1,875 Total medals",pct:71},
    {rank:3,flag:"🇩🇪",name:"Germany",value:"1,331 Total medals",pct:51},
    {rank:4,flag:"🇬🇧",name:"United Kingdom",value:"915 Total medals",pct:35},
    {rank:5,flag:"🇫🇷",name:"France",value:"849 Total medals",pct:32},
    {rank:6,flag:"🇨🇳",name:"China",value:"735 Total medals",pct:28},
    {rank:7,flag:"🇦🇺",name:"Australia",value:"686 Total medals",pct:26},
    {rank:8,flag:"🇮🇹",name:"Italy",value:"677 Total medals",pct:26},
    {rank:9,flag:"🇸🇪",name:"Sweden",value:"666 Total medals",pct:25},
    {rank:10,flag:"🇭🇺",name:"Hungary",value:"538 Total medals",pct:20},
  ],
  airports:[
    {rank:1,flag:"🇺🇸",name:"United States",value:"13,513 airports",pct:100},
    {rank:2,flag:"🇧🇷",name:"Brazil",value:"4,093 airports",pct:30},
    {rank:3,flag:"🇲🇽",name:"Mexico",value:"1,714 airports",pct:13},
    {rank:4,flag:"🇨🇦",name:"Canada",value:"1,467 airports",pct:11},
    {rank:5,flag:"🇷🇺",name:"Russia",value:"1,218 airports",pct:9},
    {rank:6,flag:"🇦🇷",name:"Argentina",value:"1,138 airports",pct:8},
    {rank:7,flag:"🇧🇴",name:"Bolivia",value:"855 airports",pct:6},
    {rank:8,flag:"🇨🇴",name:"Colombia",value:"836 airports",pct:6},
    {rank:9,flag:"🇦🇺",name:"Australia",value:"813 airports",pct:6},
    {rank:10,flag:"🇵🇾",name:"Paraguay",value:"799 airports",pct:6},
  ],
  billionaires:[
    {rank:1,flag:"🇺🇸",name:"United States",value:"813 billionaires",pct:100},
    {rank:2,flag:"🇨🇳",name:"China",value:"473 billionaires",pct:58},
    {rank:3,flag:"🇮🇳",name:"India",value:"200 billionaires",pct:25},
    {rank:4,flag:"🇩🇪",name:"Germany",value:"132 billionaires",pct:16},
    {rank:5,flag:"🇷🇺",name:"Russia",value:"120 billionaires",pct:15},
    {rank:6,flag:"🇬🇧",name:"United Kingdom",value:"118 billionaires",pct:15},
    {rank:7,flag:"🇭🇰",name:"Hong Kong",value:"95 billionaires",pct:12},
    {rank:8,flag:"🇨🇭",name:"Switzerland",value:"78 billionaires",pct:10},
    {rank:9,flag:"🇸🇦",name:"Saudi Arabia",value:"71 billionaires",pct:9},
    {rank:10,flag:"🇦🇪",name:"UAE",value:"68 billionaires",pct:8},
  ],
  corruption:[
    {rank:1,flag:"🇩🇰",name:"Denmark",value:"Score: 90 / 100 (cleanest)",pct:100},
    {rank:2,flag:"🇫🇮",name:"Finland",value:"Score: 87 / 100",pct:97},
    {rank:3,flag:"🇳🇿",name:"New Zealand",value:"Score: 85 / 100",pct:94},
    {rank:4,flag:"🇳🇴",name:"Norway",value:"Score: 84 / 100",pct:93},
    {rank:5,flag:"🇸🇬",name:"Singapore",value:"Score: 83 / 100",pct:92},
    {rank:6,flag:"🇸🇪",name:"Sweden",value:"Score: 82 / 100",pct:91},
    {rank:7,flag:"🇨🇭",name:"Switzerland",value:"Score: 82 / 100",pct:91},
    {rank:8,flag:"🇳🇱",name:"Netherlands",value:"Score: 79 / 100",pct:88},
    {rank:9,flag:"🇦🇺",name:"Australia",value:"Score: 75 / 100",pct:83},
    {rank:10,flag:"🇩🇪",name:"Germany",value:"Score: 75 / 100",pct:83},
  ],
};
let activeTop10 = 'population';
function renderTop10(){
  const tabs = document.getElementById('top10Tabs');
  if(tabs&&!tabs.children.length){
    const cats = [{k:'population',l:'👥 Population'},{k:'gdp',l:'💰 GDP'},{k:'area',l:'🗺️ Area'},{k:'tourism',l:'✈️ Tourism'},{k:'military',l:'⚔️ Military'},{k:'languages',l:'🗣️ Languages'},{k:'lifeexpectancy',l:'❤️ Life Expectancy'},{k:'renewable',l:'🌱 Renewable Energy'},{k:'internet',l:'🌐 Internet Speed'},{k:'exports',l:'📦 Exports'},{k:'education',l:'🎓 Education'},{k:'happiness',l:'😊 Happiness'},{k:'co2',l:'🏭 CO₂ Emissions'},{k:'forest',l:'🌲 Forest Cover'},{k:'nobel',l:'🏅 Nobel Prizes'},{k:'olympics',l:'🥇 Olympics'},{k:'airports',l:'✈️ Airports'},{k:'billionaires',l:'💎 Billionaires'},{k:'corruption',l:'🧹 Least Corrupt'}];
    tabs.innerHTML = cats.map(c=>`<button class="top10-tab${c.k===activeTop10?' active-t10':''}" onclick="switchTop10('${c.k}',this)">${c.l}</button>`).join('');
  }
  const content = document.getElementById('top10Content');
  if(!content) return;
  const list = top10Data[activeTop10]||[];
  const rankColors = ['gold','gold','gold','silver','bronze','','','','',''];
  content.innerHTML = `<div class="top10-list">${list.map((item,i)=>`
    <div class="top10-item">
      <div class="top10-rank ${rankColors[i]||''}">${item.rank<=3?['🥇','🥈','🥉'][item.rank-1]:item.rank}</div>
      <div class="top10-flag">${item.flag}</div>
      <div class="top10-info">
        <div class="top10-name">${item.name}</div>
        <div class="top10-val">${item.value}</div>
      </div>
      <div class="top10-bar-wrap"><div class="top10-bar" style="width:${item.pct}%"></div></div>
    </div>`).join('')}</div>`;
}
function switchTop10(key,btn){
  activeTop10=key;
  document.querySelectorAll('.top10-tab').forEach(b=>b.classList.remove('active-t10'));
  btn.classList.add('active-t10');
  renderTop10();
}
// ===== SPACE DATA =====
const spaceData = [
  {icon:"☀️",title:"The Sun",desc:"Our G-type main-sequence star is 1.39 million km in diameter — you could fit 1.3 million Earths inside it. Its core temperature reaches 15 million°C where nuclear fusion converts 600 million tonnes of hydrogen into helium every second, releasing the energy that powers all life on Earth.",fact:"Light from the Sun takes exactly 8 minutes 20 seconds to reach Earth. If the Sun suddenly went dark, we would not know for over 8 minutes."},
  {icon:"🌍",title:"Planet Earth",desc:"Our pale blue dot is the only known planet with life in the universe. Earth is 4.54 billion years old, has one moon, and orbits the Sun at 107,000 km/h. Its magnetic field, generated by a liquid iron outer core, protects life from deadly solar wind particles. The atmosphere is 78% nitrogen and 21% oxygen.",fact:"Earth's inner core is as hot as the surface of the Sun — approximately 5,500°C — yet remains solid due to immense pressure from above."},
  {icon:"🌙",title:"The Moon",desc:"Our only natural satellite formed 4.5 billion years ago when a Mars-sized body (Theia) collided with early Earth and ejected debris that coalesced into the Moon. It is the fifth-largest moon in the solar system. The Moon stabilises Earth's axial tilt (23.5°), moderating our seasons. Without it, Earth's axis could tilt wildly.",fact:"The Moon is slowly drifting away from Earth at 3.8cm per year. In 50 billion years, it will stop receding and begin slowly falling back."},
  {icon:"♂️",title:"Mars — The Red Planet",desc:"Mars is named for the Roman god of war due to its blood-red colour from iron oxide (rust) on its surface. It has the solar system's largest volcano, Olympus Mons (21.9km tall, three times Everest), and longest canyon, Valles Marineris (4,000km long — as wide as the USA). It has two small moons: Phobos and Deimos.",fact:"A year on Mars lasts 687 Earth days. Gravity is 38% of Earth's. If you weighed 70kg on Earth, you would weigh only 26.6kg on Mars."},
  {icon:"♃",title:"Jupiter — King of Planets",desc:"The gas giant is so massive that 1,300 Earths could fit inside it. It acts as the solar system's vacuum cleaner, its gravity capturing or deflecting many asteroids and comets that might otherwise strike Earth. Its Great Red Spot is a storm larger than Earth that has raged for at least 400 years.",fact:"Jupiter has 95 confirmed moons — more than any other planet. Its moon Ganymede is larger than Mercury and is the largest moon in the solar system."},
  {icon:"🪐",title:"Saturn — The Ringed Giant",desc:"Saturn's stunning ring system spans 282,000km but is only about 10m thick on average. The rings are made of 93% water ice with traces of rock. Cassini spacecraft revealed 'ring rain' — water from the rings falling into Saturn's atmosphere. Its moon Titan has lakes of liquid methane and ethane and a thick nitrogen atmosphere.",fact:"Saturn is the least dense planet — less dense than water. If you could find a bathtub large enough, Saturn would float in it."},
  {icon:"🔵",title:"Uranus — The Tilted Planet",desc:"Uranus rotates on its side with an axial tilt of 97.77° — essentially rolling around the Sun. This means its poles experience 42 years of continuous sunlight followed by 42 years of darkness. It is an ice giant composed of water, methane and ammonia ices. Its blue-green colour comes from methane absorbing red light.",fact:"Uranus has 13 known rings and 28 moons. It was the first planet discovered with a telescope, by William Herschel in 1781."},
  {icon:"🔴",title:"Neptune — The Windy World",desc:"The farthest planet is 4.5 billion km from Earth and takes 165 years to orbit the Sun. It has the strongest winds in the solar system at 2,100 km/h. Its Great Dark Spot (now gone) was a storm the size of Earth. Neptune was predicted mathematically before being observed — John Adams and Urbain Le Verrier both calculated its position.",fact:"Neptune's moon Triton orbits backwards (retrograde) and is the coldest measured body in the solar system at -235°C. It is slowly spiralling inward."},
  {icon:"🌌",title:"The Milky Way Galaxy",desc:"Our home galaxy contains 200–400 billion stars and spans 100,000 light-years in diameter. The solar system sits about 26,000 light-years from the galactic centre in the Orion Arm. The Milky Way is a barred spiral galaxy and belongs to the Local Group — a cluster of about 54 galaxies. It is on a collision course with Andromeda (in 4.5 billion years).",fact:"It takes 230 million years for the Sun to complete one orbit of the Milky Way — called a Galactic Year. The last time we were in this position, dinosaurs had just appeared."},
  {icon:"🕳️",title:"Black Holes",desc:"Black holes are regions where gravity is so extreme that not even light can escape. Stellar black holes form when massive stars (>20 solar masses) collapse. Supermassive black holes containing millions to billions of solar masses lurk at the centre of most galaxies. The first image of a black hole (M87*, 6.5 billion solar masses) was captured in 2019.",fact:"The nearest black hole to Earth is Gaia BH1, just 1,560 light-years away in Ophiuchus. It is approximately 10 times the mass of the Sun."},
  {icon:"✨",title:"Neutron Stars",desc:"When a star 8–20 times the mass of the Sun explodes as a supernova, the remaining core collapses into a neutron star — one of the densest objects in the universe. Neutron stars pack 1–3 solar masses into a sphere just 20km across. Some rotate 700 times per second (millisecond pulsars), emitting precise radio beams used as cosmic clocks.",fact:"A teaspoon of neutron star material would weigh about 10 million tonnes — equal to all the cars on Earth packed into a sugar cube."},
  {icon:"💥",title:"The Big Bang",desc:"The universe began approximately 13.8 billion years ago from an incredibly hot, dense singularity. Within 10⁻³⁶ seconds of the Big Bang, the universe underwent rapid inflation, expanding faster than light. Within 3 minutes, the first hydrogen and helium nuclei formed. The first stars appeared around 100–200 million years later.",fact:"The cosmic microwave background radiation (CMB) — the afterglow heat from the Big Bang — was accidentally discovered by Penzias and Wilson in 1965 using a radio antenna they thought was picking up pigeon droppings."},
  {icon:"🌠",title:"Exoplanets",desc:"Since the first confirmed exoplanet detection in 1992, over 5,600 planets outside our solar system have been confirmed. The Kepler Space Telescope alone found 2,700. Some orbit in the habitable zone — the Goldilocks region where liquid water could exist. The Trappist-1 system has 7 Earth-sized planets, 3 in the habitable zone, just 39 light-years away.",fact:"The exoplanet 55 Cancri e is thought to have a surface of graphite and diamond, with a diamond layer estimated to be 3km thick."},
  {icon:"🚀",title:"Human Space Exploration",desc:"Yuri Gagarin became the first human in space on 12 April 1961. Neil Armstrong stepped on the Moon on 20 July 1969 — watched live by 600 million people. As of 2024, 622 people from 41 countries have been to space. The ISS has been continuously inhabited since 2 November 2000. Private companies SpaceX, Blue Origin and Virgin Galactic now offer commercial space travel.",fact:"The ISS travels at 28,000 km/h, completing one orbit every 90 minutes. Astronauts aboard see 16 sunrises and sunsets every 24 hours."},
  {icon:"🌟",title:"Stars — Types and Life Cycles",desc:"Stars range from brown dwarfs (failed stars too small for fusion) to hypergiants 1,700 times the Sun's diameter. Red dwarfs like Proxima Centauri make up 70% of all stars and can live for trillions of years. Our Sun is a medium-sized yellow dwarf with about 5 billion years of life remaining. Stars end as white dwarfs, neutron stars, or black holes depending on their mass.",fact:"The largest known star, Stephenson 2-18, is 2,150 times the diameter of the Sun. If placed at the Sun's position, it would engulf Jupiter's orbit."},
  {icon:"🔭",title:"Telescopes — Windows to the Universe",desc:"The Hubble Space Telescope, launched in 1990, has made 1.5 million observations and helped determine the age of the universe at 13.8 billion years. The James Webb Space Telescope (JWST), launched in 2021, can see 13.6 billion light-years — back to just 100 million years after the Big Bang. It observes in infrared, revealing galaxies invisible to Hubble.",fact:"The Hubble Deep Field image (1995) pointed at a 'blank' patch of sky for 10 days and revealed 3,000 galaxies — each containing billions of stars."},
  {icon:"☄️",title:"Asteroids, Comets and Meteors",desc:"Over 1 million asteroids are known in our solar system, mostly in the Asteroid Belt between Mars and Jupiter. Comets are icy bodies from the Kuiper Belt or Oort Cloud. When Earth passes through a comet's debris trail, we get meteor showers. The Perseid meteor shower (August) produces up to 100 meteors per hour.",fact:"The asteroid that killed the dinosaurs 66 million years ago was approximately 10–15km wide and struck with the energy of 10 billion atomic bombs. It created a 180km crater in Mexico's Yucatán Peninsula."},
  {icon:"🌊",title:"Water in Space",desc:"Liquid water oceans may exist beneath the icy surfaces of Jupiter's moon Europa, Saturn's moon Enceladus, and possibly others. Enceladus actively vents water vapour geysers 40km into space. Titan has methane rain. The asteroid Ceres has brine water. Water molecules have been detected in the atmospheres of exoplanets.",fact:"Europa's subsurface ocean contains more liquid water than all of Earth's oceans combined, and it has existed for billions of years — raising serious questions about life."},
  {icon:"🌐",title:"The Observable Universe",desc:"The observable universe spans 93 billion light-years in diameter and contains an estimated 2 trillion galaxies. It is observable because light from further away has not had time to reach us in the 13.8 billion years since the Big Bang. The actual universe may be infinite. Dark matter (27%) and dark energy (68%) make up 95% of the universe — we still do not fully understand them.",fact:"The Boötes Void is a nearly empty region of space 330 million light-years across. It contains almost no galaxies — a mystery that challenges cosmological models."},
  {icon:"🛸",title:"The Search for Extraterrestrial Life",desc:"SETI (Search for Extraterrestrial Intelligence) has been scanning radio signals since 1960. The Drake Equation estimates millions of potentially communicating civilisations in the Milky Way. The Fermi Paradox asks: if they exist, where are they? In 1977, the Wow! Signal — a 72-second radio burst — remains unexplained. Mars missions have found ancient river beds and organic molecules.",fact:"The phosphine detection in Venus's atmosphere in 2020 briefly caused scientific excitement — phosphine on Earth is only produced biologically. Subsequent analysis remains controversial."},
];
function renderSpace(){
  const grid = document.getElementById('spaceGrid');
  if(!grid||grid.children.length>0) return;
grid.innerHTML = spaceData.map((s,i)=>`
<div class="space-card clickable-card" onclick="openSpace(${i})">
<div class="space-icon">${s.icon}</div>
<div class="space-title">${s.title}</div>
<div class="card-preview-text">${s.desc}</div>
<div class="card-tap-hint">Tap to explore</div>
    </div>`).join('');
}
// ===== WORLD RECORDS DATA =====
const recordsData = [
  {icon:"🏔️",title:"Tallest Mountain (Sea Level)",value:"8,848.86m",desc:"Mount Everest on the Nepal–China border. First summited by Sir Edmund Hillary (New Zealand) and Tenzing Norgay (Nepal) on 29 May 1953. The height was updated in 2020 by a joint Chinese-Nepali survey.",cat:"Nature"},
  {icon:"🏔️",title:"Tallest Mountain (Earth's Centre)",value:"6,384km from centre",desc:"Mount Chimborazo in Ecuador is actually further from Earth's centre than Everest due to Earth's equatorial bulge. It stands just 6,268m above sea level but its peak is 6,384km from Earth's core.",cat:"Nature"},
  {icon:"🌊",title:"Deepest Ocean Point",value:"11,034m",desc:"Challenger Deep in the Mariana Trench, Western Pacific Ocean. First reached by Jacques Piccard and Don Walsh in 1960. If Mount Everest were placed here, it would be covered by 2,186m of water.",cat:"Nature"},
  {icon:"🏜️",title:"Largest Hot Desert",value:"9.2 Million km²",desc:"The Sahara Desert spans 11 African countries. Surface temperatures can reach 70°C. It was green with forests and lakes just 6,000 years ago during the African Humid Period.",cat:"Nature"},
  {icon:"🌿",title:"Oldest Living Tree",value:"4,855 years old",desc:"Methuselah, a Great Basin bristlecone pine in the White Mountains of California. It was already 1,000 years old when the Egyptian pyramids were built. Its exact location is kept secret to protect it.",cat:"Nature"},
  {icon:"🌊",title:"Largest Ocean",value:"165.25 Million km²",desc:"The Pacific Ocean covers over 30% of Earth's surface — larger than all the world's land area combined. It contains the Mariana Trench (deepest point), Ring of Fire (75% of world's volcanoes), and over 25,000 islands.",cat:"Nature"},
  {icon:"💧",title:"Largest Lake by Area",value:"371,000 km²",desc:"The Caspian Sea borders Russia, Kazakhstan, Turkmenistan, Iran and Azerbaijan. Technically a lake (no outlet to ocean), it contains 78,200 km³ of water. Its water level has dropped 2m since 1995 due to climate change.",cat:"Nature"},
  {icon:"🌋",title:"Largest Volcano by Volume",value:"75,000 km³",desc:"Mauna Loa in Hawaii is the world's largest active volcano by volume and surface area. From its ocean floor base it stands 9,170m tall — taller than Everest. It last erupted in 2022.",cat:"Nature"},
  {icon:"🦕",title:"Largest Animal Ever",value:"190 tonnes",desc:"The blue whale (Balaenoptera musculus) is the largest animal ever known to have existed. Its heart is the size of a small car, its arteries wide enough for a human to crawl through, and its call can be heard 1,600km away.",cat:"Animals"},
  {icon:"🐢",title:"Oldest Living Land Animal",value:"192+ years",desc:"Jonathan the Aldabra giant tortoise, living on Saint Helena island, was born around 1832 and is still alive. He was already 50 years old when the Eiffel Tower was built. He survived both World Wars.",cat:"Animals"},
  {icon:"⚡",title:"Fastest Animal (Level Flight)",value:"389 km/h",desc:"The peregrine falcon (Falco peregrinus) reaches 389 km/h in a dive (stoop). In level flight, the white-throated needletail swift reaches 170 km/h. The fastest land animal is the cheetah at 120 km/h.",cat:"Animals"},
  {icon:"🦈",title:"Largest Fish",value:"12.65m long",desc:"The whale shark (Rhincodon typus) is the world's largest fish and the largest non-mammalian vertebrate. Despite its size, it feeds exclusively on plankton by filter feeding. It can live 70–150 years.",cat:"Animals"},
  {icon:"🦠",title:"Most Abundant Organism",value:"10³⁰ individual cells",desc:"Marine bacterioplankton (especially Prochlorococcus) is the most abundant organism on Earth. Prochlorococcus produces 20% of the world's oxygen — more than all the world's rainforests. Each cell is smaller than 1 micrometre.",cat:"Animals"},
  {icon:"🏗️",title:"Tallest Building",value:"828m",desc:"The Burj Khalifa in Dubai, UAE, completed in January 2010. It has 163 floors and 57 elevators. Construction required 330,000 m³ of concrete, 39,000 tonnes of steel, and 22 million man-hours. The tip is visible from 95km away.",cat:"Human"},
  {icon:"🌉",title:"Longest Bridge",value:"164.8km",desc:"The Danyang–Kunshan Grand Bridge in China, part of the Beijing–Shanghai High-Speed Railway. It crosses the Yangtze River Delta, spanning lakes, rivers and low-lying paddy fields. Completed in 2011 in just 4 years.",cat:"Human"},
  {icon:"🚇",title:"Longest Rail Tunnel",value:"57.09km",desc:"The Gotthard Base Tunnel in Switzerland, opened in 2016 after 17 years of construction. It passes under the Swiss Alps and cost 12.2 billion CHF. Trains travel through at 250 km/h, reducing the Zurich–Milan journey by 1 hour.",cat:"Human"},
  {icon:"📡",title:"Largest Radio Telescope",value:"500m diameter",desc:"FAST (Five-hundred-metre Aperture Spherical Telescope) in Guizhou Province, China. It uses a natural karst depression as its dish. It has discovered over 900 new pulsars and searches for signals from extraterrestrial intelligence.",cat:"Human"},
  {icon:"✈️",title:"Longest Non-Stop Flight",value:"19 hours 19 minutes",desc:"Singapore Airlines SQ24 from Singapore (Changi) to New York (Newark) covers 15,353km — the world's longest non-stop commercial flight route, operated by Airbus A350-900ULR (Ultra Long Range).",cat:"Human"},
  {icon:"🏗️",title:"Longest Wall",value:"21,196km",desc:"China's Great Wall stretches 21,196km when all sections from all dynasties are included. The Ming Dynasty sections (1368–1644) are the most famous and intact. The wall took over 2,000 years to build across multiple dynasties.",cat:"Human"},
  {icon:"🌡️",title:"Hottest Air Temperature",value:"56.7°C",desc:"Recorded at Furnace Creek (Greenland Ranch), Death Valley, California on 10 July 1913. Death Valley holds multiple temperature records including the highest ground temperature ever — 93.9°C surface temperature.",cat:"Climate"},
  {icon:"🥶",title:"Coldest Air Temperature",value:"-89.2°C",desc:"Recorded at Vostok Station, Antarctica on 21 July 1983. In 2013, satellite data suggested -93.2°C at a high ridge in East Antarctica — but this was not at surface level and is disputed.",cat:"Climate"},
  {icon:"🌪️",title:"Fastest Wind Speed (Tornado)",value:"484 km/h",desc:"Measured inside the Bridge Creek–Moore tornado in Oklahoma, USA on 3 May 1999 using mobile Doppler radar. This F5 tornado killed 36 people and caused $1 billion in damage.",cat:"Climate"},
  {icon:"🌧️",title:"Wettest Place on Earth",value:"11,873mm/year",desc:"Mawsynram, Meghalaya, India receives an average of 11,873mm of rainfall annually — about 40 times the average US city. The monsoon winds from the Bay of Bengal strike the Khasi Hills and rise, cooling and releasing their moisture.",cat:"Climate"},
  {icon:"🏜️",title:"Driest Place on Earth",value:"0.08mm/year",desc:"The Atacama Desert in Chile and Peru receives an average of only 0.08mm of rain per year in some areas. Parts have gone 400 years without rainfall. Some locations have never had rain recorded in human history.",cat:"Climate"},
  {icon:"🌊",title:"Largest Tsunami Ever Recorded",value:"524m high",desc:"The 1958 Lituya Bay megatsunami in Alaska was triggered by a magnitude 7.8 earthquake causing a rockslide into the bay. The wave stripped trees 524m up the hillside — the highest wave run-up ever recorded. The bay is only 14km long.",cat:"Climate"},
  {icon:"🦠",title:"Oldest Living Organism",value:"~80,000 years",desc:"Pando, a clonal colony of quaking aspen in Utah, USA is a single organism connected by one root system. Covering 43 hectares and weighing 6,000 tonnes, it is considered the heaviest and possibly oldest living organism on Earth.",cat:"Nature"},
  {icon:"💎",title:"Largest Diamond Ever Found",value:"3,106 carats",desc:"The Cullinan Diamond found in South Africa in 1905. It was cut into 9 major stones and 96 smaller ones. The two largest — the Stars of Africa — are set in the British Crown Jewels in the Tower of London.",cat:"Human"},
  {icon:"🌊",title:"Deepest Lake",value:"1,642m",desc:"Lake Baikal in Siberia, Russia contains 20% of the world's unfrozen fresh surface water — more than all the North American Great Lakes combined. It is 25–30 million years old, making it the world's oldest lake.",cat:"Nature"},
  {icon:"🏔️",title:"Longest Mountain Range (Submarine)",value:"65,000km",desc:"The Mid-Ocean Ridge is an underwater mountain range that stretches 65,000km through every ocean basin. It marks the boundaries of tectonic plates and is where 90% of Earth's volcanic activity occurs.",cat:"Nature"},
  {icon:"🧊",title:"Largest Ice Sheet",value:"26.5 Million km³ of ice",desc:"The Antarctic Ice Sheet is 14 million km² in area and contains enough water that if it melted, global sea levels would rise by approximately 58m. The ice is up to 4,897m thick in some places.",cat:"Nature"},
];
let recordFilter = 'All';
function renderRecords(){
  const filters = document.getElementById('recordFilters');
  if(filters&&!filters.children.length){
    const cats = ['All','Nature','Animals','Human','Climate'];
    filters.innerHTML = cats.map(c=>`<button class="filter-chip${c==='All'?' active-chip':''}" onclick="filterRecords('${c}',this)">${c}</button>`).join('');
  }
  const grid = document.getElementById('recordsGrid');
  if(!grid) return;
  const filtered = recordFilter==='All' ? recordsData : recordsData.filter(r=>r.cat===recordFilter);
  grid.innerHTML = filtered.map((r,i)=>{
    const realIdx = recordsData.indexOf(r);
return `<div class="record-card clickable-card" onclick="openRecord(${realIdx})">
<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:.5rem;margin-bottom:.4rem;">
<div class="record-icon">${r.icon}</div>
<span class="record-cat">${r.cat}</span>
</div>
<div class="record-title">${r.title}</div>
<div class="record-val">${r.value}</div>
<div class="card-preview-text">${r.desc}</div>
<div class="card-tap-hint">Tap for details</div>
    </div>`;}).join('');
}
function filterRecords(cat,btn){
  recordFilter=cat;
  document.querySelectorAll('#recordFilters .filter-chip').forEach(b=>b.classList.remove('active-chip'));
  btn.classList.add('active-chip');
  renderRecords();
}
// ===== SYSTEM OVERVIEW =====
function renderSysOverview(){
  const el = document.getElementById('sysoverviewContent');
  if(!el || el.children.length > 0) return;
el.innerHTML = `
<div class="overview-hero">
<div style="font-size:.68rem;font-weight:800;color:var(--accent);font-family:'DM Mono',monospace;text-transform:uppercase;letter-spacing:.1em;margin-bottom:.5rem">🖥️ Mega Mind Atlas v4.0</div>
<div style="font-size:1.2rem;font-weight:900;margin-bottom:.5rem;letter-spacing:-.02em">Microservices-Based World Geography Platform</div>
<div style="font-size:.82rem;color:var(--text2);line-height:1.7;max-width:640px">A full-stack educational web application demonstrating microservices architecture through an interactive world geography explorer. Built to showcase distributed systems, API design, and modern frontend development.</div>
<div style="margin-top:1rem;display:flex;flex-wrap:wrap;">
${['HTML5','CSS3','Vanilla JS','Claude AI API','REST APIs','Kafka','PostgreSQL','MongoDB','Redis','TimescaleDB'].map(t=>`<span class="tech-pill">⚙️ ${t}</span>`).join('')}
</div>
</div>
<div class="proj-section">
<div class="proj-section-title"><span class="proj-section-icon">🎯</span> Project Purpose & Goals</div>
<div class="proj-grid">
${[
{icon:'🎓',title:'Educational Purpose',desc:'Demonstrate microservices architecture principles in a real-world interactive application.'},
{icon:'🌍',title:'Geography Learning',desc:'Provide an interactive platform to explore 195+ countries, currencies, wildlife, landmarks and cultural festivals.'},
{icon:'🤖',title:'AI Integration',desc:'Showcase integration of large language models (Claude AI) for dynamic content generation in the quiz system.'},
{icon:'📐',title:'System Design',desc:'Illustrate distributed system concepts: service decomposition, API gateways, message buses, and polyglot persistence.'},
].map(c=>`<div class="proj-card"><div class="proj-card-icon">${c.icon}</div><div class="proj-card-title">${c.title}</div><div class="proj-card-desc">${c.desc}</div></div>`).join('')}
</div>
</div>
<div class="proj-section">
<div class="proj-section-title"><span class="proj-section-icon">🏗️</span> System Components</div>
<table class="proj-table">
<thead><tr><th>Component</th><th>Technology</th><th>Responsibility</th><th>Port</th></tr></thead>
<tbody>
${[
['API Gateway','Nginx / Node.js','Single entry point, routing, auth, rate limiting','3000'],
['Geography Service','Node.js + PostgreSQL','Country data, capitals, regions, demographics','3001'],
['Population Service','Node.js + MongoDB','Population stats, growth rates, density data','3002'],
['Climate Service','Node.js + TimescaleDB','Temperature, weather patterns, climate zones','3003'],
['Map Service','Node.js + Redis + S3','Map tiles, geospatial queries, caching','3004'],
['Currency Service','Node.js + Redis','Exchange rates, conversions, financial data','3005'],
['Wildlife Service','Node.js + MongoDB','Animal data, habitats, conservation status','3006'],
['Agri Service','Node.js + PostgreSQL','Farming, crops, agricultural statistics','3007'],
['Travel Service','Node.js + MongoDB','Picnic spots, landmarks, tourism data','3008'],
['AI Quiz Service','Claude API','Dynamic question generation, difficulty scaling','3009'],
['Message Bus','Apache Kafka','Async event streaming between services','—'],
['Frontend','HTML/CSS/JS','Single-page application, user interface','80'],
].map(r=>`<tr>${r.map((cell,i)=>`<td${i===0?' style="font-weight:700"':''}>${cell}</td>`).join('')}</tr>`).join('')}
</tbody>
</table>
</div>
<div class="proj-section">
<div class="proj-section-title"><span class="proj-section-icon">💾</span> Data Architecture (Polyglot Persistence)</div>
<div class="proj-grid">
${[
{icon:'🐘',title:'PostgreSQL',badge:'Relational',color:'#3b82f6',desc:'Stores structured country data and agricultural records. Best for complex queries with joins and ACID compliance.'},
{icon:'🍃',title:'MongoDB',badge:'Document',color:'#10b981',desc:'Handles flexible JSON documents for population stats, wildlife records, and travel data with varying schema.'},
{icon:'⏱️',title:'TimescaleDB',badge:'Time-Series',color:'#8b5cf6',desc:'Optimised for climate and weather time-series data. Built on PostgreSQL with automatic partitioning.'},
{icon:'⚡',title:'Redis',badge:'In-Memory',color:'#f59e0b',desc:'High-speed caching for exchange rates and map tiles. Reduces database load with sub-millisecond responses.'},
].map(c=>`<div class="proj-card"><div style="display:flex;align-items:center;gap:.6rem;margin-bottom:.5rem"><div class="proj-card-icon" style="margin:0">${c.icon}</div><span style="background:${c.color}18;color:${c.color};border:1px solid ${c.color}40;border-radius:20px;padding:.15rem .55rem;font-size:.64rem;font-weight:800">${c.badge}</span></div><div class="proj-card-title">${c.title}</div><div class="proj-card-desc">${c.desc}</div></div>`).join('')}
</div>
  </div>`;
}
// ===== SYSTEM FLOW =====
function renderSysFlow(){
  const el = document.getElementById('sysflowContent');
  if(!el || el.children.length > 0) return;
  const flows = [
    {
      title:'🌍 Country Explorer Flow',
      color:'var(--accent)',
      steps:[
        {n:'1',title:'User Interaction',desc:'User clicks a country in the Atlas Explorer sidebar list or uses the global search bar.'},
        {n:'2',title:'Frontend Request',desc:'JavaScript calls the Geography Service REST API: GET /api/geography/country/:id with auth token.'},
        {n:'3',title:'API Gateway',desc:'Nginx gateway validates the request, applies rate limiting (100 req/min), and routes to geography-service:3001.'},
        {n:'4',title:'Geography Service',desc:'Queries PostgreSQL for country data. Publishes country.viewed event to Kafka topic.'},
        {n:'5',title:'Parallel Data Fetch',desc:'Population Service and Climate Service consume the Kafka event and preload their data asynchronously.'},
        {n:'6',title:'Response Assembly',desc:'Geography Service returns JSON payload with 19 data fields to the API Gateway.'},
        {n:'7',title:'Frontend Render',desc:'JavaScript receives response and renders the 4-tab detail card (Overview, Details, Culture, Fun Facts).'},
      ]
    },
    {
      title:'🤖 AI Quiz Generation Flow',
      color:'var(--accent4)',
      steps:[
        {n:'1',title:'User Configuration',desc:'User selects topic, difficulty, region, and question count in the Quiz panel settings.'},
        {n:'2',title:'Prompt Construction',desc:'Frontend builds a structured prompt with quiz parameters and sends to Claude API endpoint.'},
        {n:'3',title:'Claude AI Processing',desc:'Claude claude-sonnet-4-20250514 processes the prompt and generates N unique MCQ questions as JSON.'},
        {n:'4',title:'Response Parsing',desc:'Frontend parses the JSON array, validates structure (4 options, valid answer index, explanation).'},
        {n:'5',title:'Quiz Rendering',desc:'Questions are displayed one by one with progress bar, score tracking, and answer feedback.'},
        {n:'6',title:'Result Storage',desc:'Quiz score and metadata saved to localStorage for history and personalisation.'},
      ]
    },
    {
      title:'💱 Currency Rate Flow',
      color:'var(--accent5)',
      steps:[
        {n:'1',title:'Rate Refresh Trigger',desc:'Currency Service receives POST /refresh from a scheduled cron job every 60 minutes.'},
        {n:'2',title:'External API Call',desc:'Service fetches live rates from external forex provider and stores in Redis with 1-hour TTL.'},
        {n:'3',title:'Kafka Event Published',desc:'rate.refreshed event published to Kafka. Other services can subscribe to currency changes.'},
        {n:'4',title:'User Request',desc:'User opens Currency panel → Frontend calls GET /api/currency/rates.'},
        {n:'5',title:'Cache Hit',desc:'Currency Service reads from Redis cache (sub-millisecond). Returns 49 currency objects as JSON.'},
        {n:'6',title:'Frontend Display',desc:'Table rendered with search/filter functionality. Rates shown relative to 1 USD.'},
      ]
    },
  ];
el.innerHTML = flows.map(flow=>`
<div class="proj-section">
<div class="proj-section-title" style="border-bottom-color:${flow.color}40">
<span>${flow.title}</span>
</div>
      ${flow.steps.map((s,i)=>`
        <div class="flow-step">
          <div class="flow-step-num" style="background:linear-gradient(135deg,${flow.color},${flow.color}aa)">${s.n}</div>
          <div class="flow-step-body">
            <div class="flow-step-title">${s.title}</div>
            <div class="flow-step-desc">${s.desc}</div>
          </div>
        </div>
        ${i < flow.steps.length-1 ? '<div class="flow-arrow">↓</div>' : ''}
`).join('')}
    </div>`).join('');
}
// ===== FEATURES =====
function renderFeatures(){
  const el = document.getElementById('featuresContent');
  if(!el || el.children.length > 0) return;
  const categories = [
    {
      icon:'🗺️', title:'Geography & Exploration',
      items:[
        {name:'196 Country Atlas',desc:'Complete database of 196 countries with 19 data fields each — population, area, GDP, climate, timezone, landmark, fun fact, food, government, religion, sport and more.'},
        {name:'4-Tab Country Detail',desc:'Each country has Overview, Details, Culture, and Fun Facts tabs for deep-dive exploration.'},
        {name:'Region Filtering',desc:'Filter countries by All, Asia, Europe, Americas, Africa, Oceania with instant results.'},
        {name:'World Map Overview',desc:'Continent cards with population, area, highlights and direct navigation to filtered atlas view.'},
        {name:'Global Search',desc:'Unified search bar covering countries, currencies, animals and landmarks with live dropdown results.'},
      ]
    },
    {
      icon:'🤖', title:'AI-Powered Features',
      items:[
        {name:'AI Quiz Generator',desc:'Claude AI generates fresh, unique quiz questions on demand. Never repeat the same quiz twice.'},
        {name:'Configurable Quiz',desc:'Choose topic (9 options), difficulty (4 levels), region focus, and question count (1–100).'},
        {name:'Today\'s Facts',desc:'12 curated fascinating world facts covering science, history, nature and geography.'},
        {name:'Smart Error Handling',desc:'Graceful fallback to Classic Quiz if AI API is unavailable, with clear error messaging.'},
      ]
    },
    {
      icon:'🌐', title:'Multilingual Support',
      items:[
        {name:'9 Languages',desc:'Full UI translation for English, Hindi, Marathi, French, Spanish, Arabic, Chinese, German, Portuguese.'},
        {name:'RTL Support',desc:'Arabic language automatically switches the entire layout to right-to-left direction.'},
        {name:'Instant Switching',desc:'Language changes apply instantly to all nav items, page titles, search placeholders and badges.'},
      ]
    },
    {
      icon:'⭐', title:'Personalisation',
      items:[
        {name:'Favourites System',desc:'Save favourite countries with one tap. Persistent across sessions via localStorage.'},
        {name:'Browsing History',desc:'Automatic tracking of all visited countries with timestamps (just now / 3h ago).'},
        {name:'Settings Panel',desc:'Theme, font size, default region, fun facts toggle, quiz explanations, sound effects.'},
        {name:'Feedback System',desc:'In-app feedback with type selector, 5-star rating, and text message.'},
      ]
    },
    {
      icon:'📚', title:'Educational Content',
      items:[
        {name:'49 World Currencies',desc:'Currency table with exchange rates, codes, symbols and flags for 49 countries.'},
        {name:'20 Wildlife Species',desc:'Animal cards with conservation status (EN/VU/LC), habitat and description.'},
        {name:'Famous Landmarks',desc:'20 iconic landmarks filterable by Ancient / Natural / Modern / Historic / Religious.'},
        {name:'Culture & Festivals',desc:'14 global festivals with location, month, description and cultural context.'},
        {name:'Top 10 Rankings',desc:'Population, GDP, Area and Tourism rankings with animated progress bars.'},
        {name:'Space & Universe',desc:'12 space cards covering planets, galaxies, black holes and cosmology.'},
        {name:'World Records',desc:'16 records covering nature, animals, human achievements and climate extremes.'},
      ]
    },
    {
      icon:'🏗️', title:'Project / Technical',
      items:[
        {name:'Microservices Architecture',desc:'8 independent services diagram with API gateway, message bus, and 4 data stores.'},
        {name:'System Flow Diagrams',desc:'Step-by-step request lifecycle for Country Explorer, AI Quiz, and Currency flows.'},
        {name:'Functional Requirements',desc:'17 categorised functional requirements with priority labels.'},
        {name:'Non-Functional Requirements',desc:'Performance, security, scalability, usability, reliability and maintainability specs.'},
        {name:'Key Concepts',desc:'8 core microservices concepts with definitions and code examples.'},
      ]
    },
  ];
el.innerHTML = categories.map(cat=>`
<div class="feat-category">
<div class="feat-cat-title">${cat.icon} ${cat.title}</div>
      ${cat.items.map(item=>`
        <div class="feat-item">
          <div class="feat-check">✅</div>
          <div class="feat-info">
            <div class="feat-name">${item.name}</div>
            <div class="feat-desc">${item.desc}</div>
          </div>
</div>`).join('')}
    </div>`).join('');
}
// ===== FUNCTIONAL REQUIREMENTS =====
function renderFuncReq(){
  const el = document.getElementById('funcreqContent');
  if(!el || el.children.length > 0) return;
  const reqs = [
    {id:'FR-01',category:'Atlas',title:'Country Data Display',desc:'The system shall display comprehensive data for all 196 countries including name, flag, capital, population, area, GDP, language, currency, climate, timezone, landmark, fun fact, traditional food, government type, independence year, religion, and national sport.',priority:'High'},
    {id:'FR-02',category:'Atlas',title:'Region Filtering',desc:'The system shall allow users to filter the country list by geographic region: All, Asia, Europe, Americas, Africa, and Oceania. Filter changes shall update the list within 100ms.',priority:'High'},
    {id:'FR-03',category:'Search',title:'Global Search',desc:'The system shall provide a unified search bar that queries countries (by name, capital, landmark, food, language), currencies (by name, country, code), and animals simultaneously, returning results in a live dropdown.',priority:'High'},
    {id:'FR-04',category:'Currency',title:'Currency Exchange Table',desc:'The system shall display exchange rates for 49 currencies relative to 1 USD, including country flag, currency name, ISO code, and rate. The table shall be searchable.',priority:'High'},
    {id:'FR-05',category:'Quiz',title:'AI Quiz Generation',desc:'The system shall allow users to configure and generate quizzes via Claude AI with parameters: topic (9 options), difficulty (4 levels), region focus (6 options), and question count (1–100). Each quiz shall be unique.',priority:'High'},
    {id:'FR-06',category:'Quiz',title:'Classic Quiz Mode',desc:'The system shall provide a Classic Quiz mode with 20 pre-defined questions that works without internet access, as a fallback for AI quiz failures.',priority:'Medium'},
    {id:'FR-07',category:'Quiz',title:'Quiz Scoring',desc:'The system shall track score in real-time, display a progress bar, show correct/incorrect feedback with explanations after each answer, and display a final result screen with percentage.',priority:'High'},
    {id:'FR-08',category:'Personalisation',title:'Favourites Management',desc:'The system shall allow users to save and remove favourite countries using a persistent star button. Favourites shall be stored in localStorage and survive browser refresh.',priority:'Medium'},
    {id:'FR-09',category:'Personalisation',title:'Browsing History',desc:'The system shall automatically log all visited countries with timestamps. History shall store up to 50 entries and allow bulk clearing.',priority:'Medium'},
    {id:'FR-10',category:'Personalisation',title:'User Settings',desc:'The system shall provide configurable settings for: theme (dark/light), font size (4 options), default region, fun facts visibility, quiz explanations, and sound effects.',priority:'Medium'},
    {id:'FR-11',category:'Language',title:'Multilingual UI',desc:'The system shall support 9 interface languages: English, Hindi, Marathi, French, Spanish, Arabic, Chinese, German, Portuguese. Language changes shall apply instantly to all UI text.',priority:'High'},
    {id:'FR-12',category:'Language',title:'RTL Layout Support',desc:'When Arabic is selected, the system shall switch the document direction to RTL and reflow all layout components accordingly.',priority:'Medium'},
    {id:'FR-13',category:'Content',title:'Landmarks & Culture',desc:'The system shall display at least 20 famous landmarks and 14 cultural festivals with filtering by category/region. Each entry shall include description, location, and contextual information.',priority:'Low'},
    {id:'FR-14',category:'Content',title:'Top 10 Rankings',desc:'The system shall display ranked lists for Population, GDP, Area, and Tourism with animated progress bars showing relative values.',priority:'Low'},
    {id:'FR-15',category:'Feedback',title:'User Feedback Submission',desc:'The system shall allow users to submit feedback with a type selector (Bug/Feature/Content/Praise), a 1–5 star rating, and a text message. Submissions shall be stored locally.',priority:'Low'},
    {id:'FR-16',category:'Project',title:'Architecture Diagram',desc:'The system shall display an interactive microservices architecture diagram showing 8 services, API gateway, Kafka message bus, and 4 database types.',priority:'High'},
    {id:'FR-17',category:'Project',title:'System Documentation',desc:'The system shall include System Overview, System Flow diagrams, Feature catalogue, Functional Requirements, and Non-Functional Requirements as navigable panels.',priority:'High'},
  ];
  const catColors = {Atlas:'#3b82f6',Search:'#8b5cf6',Currency:'#f59e0b',Quiz:'#10b981',Personalisation:'#f97316',Language:'#06b6d4',Content:'#ec4899',Project:'#6366f1',Feedback:'#84cc16'};
el.innerHTML = `
<div style="margin-bottom:1.2rem;padding:.9rem 1rem;background:var(--surface2);border:1px solid var(--border);border-radius:14px;font-size:.78rem;color:var(--text2);line-height:1.6">
<strong>📋 Definition:</strong> Functional requirements define <em>what the system must do</em> — specific behaviours, features, and interactions the system shall provide to its users.
<div style="margin-top:.5rem;display:flex;gap:.5rem;flex-wrap:wrap">
<span class="req-priority prio-high">🔴 High Priority</span>
<span class="req-priority prio-medium">🟡 Medium Priority</span>
<span class="req-priority prio-low">🟢 Low Priority</span>
<span style="font-size:.7rem;color:var(--text2);margin-left:.3rem;align-self:center">${reqs.length} total requirements</span>
</div>
</div>
<table class="proj-table">
<thead><tr><th>ID</th><th>Category</th><th>Requirement</th><th>Description</th><th>Priority</th></tr></thead>
<tbody>
      ${reqs.map(r=>`<tr>
        <td><span class="req-id">${r.id}</span></td>
        <td><span style="background:${catColors[r.category]||'var(--accent)'}18;color:${catColors[r.category]||'var(--accent)'};border:1px solid ${catColors[r.category]||'var(--accent)'}40;border-radius:20px;padding:.15rem .55rem;font-size:.64rem;font-weight:800;white-space:nowrap">${r.category}</span></td>
        <td style="font-weight:700;min-width:130px">${r.title}</td>
        <td style="color:var(--text2)">${r.desc}</td>
        <td><span class="req-priority prio-${r.priority.toLowerCase()}">${r.priority}</span></td>
</tr>`).join('')}
</tbody>
  </table>`;
}
// ===== NON-FUNCTIONAL REQUIREMENTS =====
function renderNonFuncReq(){
  const el = document.getElementById('nonfuncreqContent');
  if(!el || el.children.length > 0) return;
  const nfrs = [
    {icon:'⚡',title:'Performance',color:'#f59e0b',metrics:[
      {label:'Page Load Time (initial)',val:'< 3 seconds'},
      {label:'Panel Switch Time',val:'< 100ms'},
      {label:'Search Response Time',val:'< 50ms'},
      {label:'API Response Time (p95)',val:'< 500ms'},
      {label:'AI Quiz Generation',val:'< 8 seconds'},
      {label:'Currency Cache Hit Rate',val:'> 95%'},
    ]},
    {icon:'📈',title:'Scalability',color:'#3b82f6',metrics:[
      {label:'Concurrent Users (per service)',val:'1,000+'},
      {label:'Horizontal Scaling',val:'Each service independently scalable'},
      {label:'Database Sharding',val:'Supported via service-level isolation'},
      {label:'Load Balancing',val:'Round-robin via API Gateway'},
      {label:'Auto-scaling Trigger',val:'CPU > 70% for 2 minutes'},
      {label:'Max Countries Supported',val:'Unlimited (data-driven)'},
    ]},
    {icon:'🔒',title:'Security',color:'#ef4444',metrics:[
      {label:'Authentication',val:'JWT tokens (Bearer auth)'},
      {label:'HTTPS',val:'TLS 1.3 enforced'},
      {label:'Rate Limiting',val:'100 req/min per IP'},
      {label:'CORS Policy',val:'Whitelist-only origins'},
      {label:'API Key Storage',val:'Environment variables only'},
      {label:'Data Encryption (at rest)',val:'AES-256 for databases'},
    ]},
    {icon:'🌐',title:'Usability',color:'#10b981',metrics:[
      {label:'Language Support',val:'9 languages'},
      {label:'RTL Support',val:'Arabic (full layout flip)'},
      {label:'Accessibility (WCAG)',val:'Level AA compliant'},
      {label:'Mobile Responsive',val:'Min 360px viewport'},
      {label:'Theme Support',val:'Dark & Light modes'},
      {label:'Font Size Options',val:'4 levels (14–20px)'},
    ]},
    {icon:'🛡️',title:'Reliability & Availability',color:'#8b5cf6',metrics:[
      {label:'Target Uptime (SLA)',val:'99.9% (< 8.76h downtime/yr)'},
      {label:'Service Fault Tolerance',val:'Circuit breaker pattern'},
      {label:'AI Fallback',val:'Classic quiz if AI unavailable'},
      {label:'Data Backup',val:'Daily snapshots, 30-day retention'},
      {label:'Health Checks',val:'GET /health on all services'},
      {label:'Graceful Degradation',val:'Core features work offline'},
    ]},
    {icon:'🔧',title:'Maintainability',color:'#06b6d4',metrics:[
      {label:'Code Style',val:'ESLint + Prettier enforced'},
      {label:'Test Coverage',val:'> 80% unit test coverage'},
      {label:'API Versioning',val:'/api/v1/ prefix on all endpoints'},
      {label:'Service Independence',val:'Zero shared databases between services'},
      {label:'Deployment',val:'Docker containers + Kubernetes'},
      {label:'Logging',val:'Centralised via ELK stack'},
    ]},
    {icon:'📦',title:'Portability & Compatibility',color:'#f97316',metrics:[
      {label:'Browser Support',val:'Chrome 90+, Firefox 88+, Safari 14+'},
      {label:'Container Runtime',val:'Docker 20.x+'},
      {label:'Node.js Version',val:'18 LTS+'},
      {label:'Database Versions',val:'PostgreSQL 14+, MongoDB 6+, Redis 7+'},
      {label:'OS Compatibility',val:'Linux, macOS, Windows (via Docker)'},
      {label:'Offline Mode',val:'Core atlas, classic quiz, currency table'},
    ]},
  ];
el.innerHTML = `
<div style="margin-bottom:1.2rem;padding:.9rem 1rem;background:var(--surface2);border:1px solid var(--border);border-radius:14px;font-size:.78rem;color:var(--text2);line-height:1.6">
<strong>📋 Definition:</strong> Non-functional requirements define <em>how well the system performs</em> — quality attributes like performance, security, scalability and reliability that constrain the system design.
</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
    ${nfrs.map(nfr=>`
      <div class="nfr-card" style="border-top:3px solid ${nfr.color}">
        <div class="nfr-head">
          <span class="nfr-icon">${nfr.icon}</span>
          <div>
            <div class="nfr-title">${nfr.title}</div>
          </div>
        </div>
        ${nfr.metrics.map(m=>`<div class="nfr-metric"><span class="nfr-metric-label">${m.label}</span><span class="nfr-metric-val">${m.val}</span></div>`).join('')}
</div>`).join('')}
  </div>`;
}
// ===== EXPANDABLE CARD MODAL =====
function openExpModal(icon, title, sub, bodyHtml){
  document.getElementById('expIcon').textContent = icon;
  document.getElementById('expTitle').textContent = title;
  document.getElementById('expSub').textContent = sub;
  document.getElementById('expBody').innerHTML = bodyHtml;
  document.getElementById('expOverlay').classList.add('open');
  document.getElementById('expModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeExpModal(){
  document.getElementById('expOverlay').classList.remove('open');
  document.getElementById('expModal').classList.remove('open');
  document.body.style.overflow = '';
}
document.addEventListener('keydown', e=>{ if(e.key==='Escape') closeExpModal(); });
// ── FACT CARD EXPAND ──
function openFact(idx){
  const f = todaysFacts[idx];
  openExpModal('📰', f.text,
    'World Fact #' + (idx+1),
`<div class="exp-modal-desc">${f.text}</div>
     <div class="exp-modal-fact"><strong>💡 Context & Detail</strong>${f.context}</div>`
  );
}
// ── LANDMARK CARD EXPAND ──
function openLandmark(idx){
  const l = landmarksData[idx];
  const tagColors = {Ancient:'#f59e0b',Natural:'#10b981',Modern:'#3b82f6',Historic:'#8b5cf6',Religious:'#ec4899'};
  const col = tagColors[l.tag]||'var(--accent)';
  openExpModal(l.emoji, l.name,
    l.location,
`<div class="exp-modal-meta">
<span class="exp-meta-pill">📍 ${l.location}</span>
<span class="exp-meta-pill">🗓️ ${l.era}</span>
<span class="exp-meta-pill" style="background:${col}18;color:${col};border-color:${col}40">${l.tag}</span>
</div>
     <div class="exp-modal-desc">${l.desc}</div>`
  );
}
// ── FESTIVAL CARD EXPAND ──
function openFestival(idx){
  const f = cultureData[idx];
  openExpModal(f.icon, f.name,
    f.location + ' · ' + f.month,
`<div class="exp-modal-meta">
<span class="exp-meta-pill">📍 ${f.location}</span>
<span class="exp-meta-pill">🗓️ ${f.month}</span>
<span class="exp-meta-pill">🌏 ${f.region}</span>
</div>
<div class="exp-modal-desc">${f.desc}</div>
     <div class="exp-modal-fact"><strong>🏷️ Tags</strong>${f.tags.map(t=>`<span style="display:inline-block;background:var(--surface2);border:1px solid var(--border);border-radius:20px;padding:.2rem .6rem;font-size:.72rem;font-weight:700;margin:.2rem">${t}</span>`).join(' ')}</div>`
  );
}
// ── SPACE CARD EXPAND ──
function openSpace(idx){
  const s = spaceData[idx];
  openExpModal(s.icon, s.title,
    'Space & Universe',
`<div class="exp-modal-desc">${s.desc}</div>
     <div class="exp-modal-fact"><strong>💡 Did You Know?</strong>${s.fact}</div>`
  );
}
// ── RECORD CARD EXPAND ──
function openRecord(idx){
  const r = recordsData[idx];
  const catColors = {Nature:'#10b981',Animals:'#f59e0b',Human:'#3b82f6',Climate:'#06b6d4'};
  const col = catColors[r.cat]||'var(--accent)';
  openExpModal(r.icon, r.title,
    r.value,
`<div class="exp-modal-meta">
<span class="exp-meta-pill" style="background:${col}18;color:${col};border-color:${col}40">📂 ${r.cat}</span>
<span class="exp-meta-pill" style="color:var(--accent3);font-weight:900;font-size:.85rem">${r.value}</span>
</div>
     <div class="exp-modal-desc">${r.desc}</div>`
  );
}
// ── TOP10 ITEM EXPAND ──
function openTop10Item(key, idx){
  const item = top10Data[key][idx];
  const catLabels = {population:'World Population Ranking',gdp:'GDP Ranking',area:'Country Area Ranking',tourism:'Tourism Ranking',military:'Military Spending',languages:'Most Spoken Languages',lifeexpectancy:'Life Expectancy',renewable:'Renewable Energy %'};
  openExpModal(item.flag, item.name,
    catLabels[key] + ' — Rank #' + item.rank,
`<div class="exp-modal-meta">
<span class="exp-meta-pill">🏅 Rank #${item.rank}</span>
<span class="exp-meta-pill" style="color:var(--accent);font-weight:800">${item.value}</span>
<span class="exp-meta-pill">${catLabels[key]}</span>
</div>
     <div class="exp-modal-desc" style="font-size:1rem;font-weight:700;color:var(--text)">${item.flag} ${item.name} ranks <strong style="color:var(--accent)">#${item.rank}</strong> in the world for ${catLabels[key].toLowerCase()} with <strong style="color:var(--accent3)">${item.value}</strong>.</div>`
  );
}
// ===== AUTH SYSTEM =====
let currentUser = JSON.parse(localStorage.getItem('mma_user') || 'null');
function initAuth(){
  if(currentUser) showLoggedInState();
  else showLoggedOutState();
}
function showLoggedOutState(){
  document.getElementById('profileLoginBtn').style.display = 'flex';
  document.getElementById('profileAvatarBtn').style.display = 'none';
}
function showLoggedInState(){
  const u = currentUser;
  const initials = (u.firstName[0]||'') + (u.lastName ? u.lastName[0] : '');
  document.getElementById('profileLoginBtn').style.display = 'none';
  document.getElementById('profileAvatarBtn').style.display = 'flex';
  document.getElementById('avatarCircle').textContent = initials.toUpperCase() || '👤';
  document.getElementById('pmAvatar').textContent = initials.toUpperCase() || '👤';
  document.getElementById('pmName').textContent = u.firstName + ' ' + (u.lastName||'');
  document.getElementById('pmEmail').textContent = u.email;
}
function openAuthModal(screen){
  showScreen(screen + 'Screen');
  document.getElementById('authOverlay').classList.add('open');
  document.getElementById('authModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeAuthModal(){
  document.getElementById('authOverlay').classList.remove('open');
  document.getElementById('authModal').classList.remove('open');
  document.body.style.overflow = '';
}
function showScreen(id){
  ['loginScreen','registerScreen','forgotScreen','authSuccessScreen'].forEach(s=>{
    const el = document.getElementById(s);
    if(el) el.style.display = s===id ? 'block' : 'none';
  });
}
function togglePwd(inputId, btn){
  const inp = document.getElementById(inputId);
  if(!inp) return;
  if(inp.type === 'password'){ inp.type = 'text'; btn.textContent = '🙈'; }
  else { inp.type = 'password'; btn.textContent = '👁️'; }
}
function loginUser(){
  const email = (document.getElementById('loginEmail')||{value:''}).value.trim();
  const pass = (document.getElementById('loginPassword')||{value:''}).value;
  const errEl = document.getElementById('loginError');
  if(!email || !pass){ errEl.textContent = 'Please fill in all fields.'; return; }
  if(!email.includes('@')){ errEl.textContent = 'Please enter a valid email.'; return; }
// Check if user exists in localStorage
  const users = JSON.parse(localStorage.getItem('mma_users')||'[]');
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if(!user){ errEl.textContent = 'No account found with this email. Please register.'; return; }
  if(user.password !== btoa(pass)){ errEl.textContent = 'Incorrect password. Please try again.'; return; }
  errEl.textContent = '';
  currentUser = {firstName: user.firstName, lastName: user.lastName, email: user.email, region: user.region, bio: user.bio||'', joinDate: user.joinDate, quizCount: user.quizCount||0};
  localStorage.setItem('mma_user', JSON.stringify(currentUser));
  document.getElementById('successIcon').textContent = '🎉';
  document.getElementById('successTitle').textContent = 'Welcome back, ' + user.firstName + '!';
  document.getElementById('successMsg').textContent = 'You are now logged in to Mega Mind Atlas.';
  showScreen('authSuccessScreen');
  showLoggedInState();
  setTimeout(closeAuthModal, 1800);
}
function registerUser(){
  const first = (document.getElementById('regFirst')||{value:''}).value.trim();
  const last = (document.getElementById('regLast')||{value:''}).value.trim();
  const email = (document.getElementById('regEmail')||{value:''}).value.trim();
  const pass = (document.getElementById('regPassword')||{value:''}).value;
  const region = (document.getElementById('regRegion')||{value:''}).value;
  const errEl = document.getElementById('regError');
  if(!first||!email||!pass){ errEl.textContent = 'Please fill in all required fields.'; return; }
  if(!email.includes('@')){ errEl.textContent = 'Please enter a valid email.'; return; }
  if(pass.length < 6){ errEl.textContent = 'Password must be at least 6 characters.'; return; }
  const users = JSON.parse(localStorage.getItem('mma_users')||'[]');
  if(users.find(u => u.email.toLowerCase() === email.toLowerCase())){ errEl.textContent = 'An account with this email already exists.'; return; }
  const newUser = {firstName: first, lastName: last, email: email, password: btoa(pass), region: region, bio:'', joinDate: new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}), quizCount:0};
  users.push(newUser);
  localStorage.setItem('mma_users', JSON.stringify(users));
  currentUser = {firstName: first, lastName: last, email: email, region: region, bio:'', joinDate: newUser.joinDate, quizCount: 0};
  localStorage.setItem('mma_user', JSON.stringify(currentUser));
  errEl.textContent = '';
  document.getElementById('successIcon').textContent = '🌍';
  document.getElementById('successTitle').textContent = 'Welcome, ' + first + '!';
  document.getElementById('successMsg').textContent = 'Your Mega Mind Atlas account has been created successfully.';
  showScreen('authSuccessScreen');
  showLoggedInState();
  setTimeout(closeAuthModal, 2000);
}
function socialLogin(provider){
  const names = {Google: ['Alex','Johnson'], GitHub: ['Dev','User']};
  const [first, last] = names[provider]||['User',''];
  const email = first.toLowerCase() + '@' + provider.toLowerCase() + '-login.com';
  currentUser = {firstName: first, lastName: last, email: email, region:'🌍 Worldwide', bio:'Signed in via ' + provider, joinDate: new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}), quizCount:0};
  localStorage.setItem('mma_user', JSON.stringify(currentUser));
  document.getElementById('successIcon').textContent = provider==='Google'?'🔴':'⚫';
  document.getElementById('successTitle').textContent = 'Logged in via ' + provider;
  document.getElementById('successMsg').textContent = 'Welcome, ' + first + '! Enjoy exploring the atlas.';
  showScreen('authSuccessScreen');
  showLoggedInState();
  setTimeout(closeAuthModal, 1800);
}
function forgotPassword(){
  const email = (document.getElementById('forgotEmail')||{value:''}).value.trim();
  const errEl = document.getElementById('forgotError');
  if(!email.includes('@')){ errEl.textContent = 'Please enter a valid email address.'; return; }
  errEl.style.color = 'var(--accent2)';
  errEl.textContent = '✅ Reset link sent! Check your email inbox.';
  setTimeout(()=>{ errEl.textContent=''; showScreen('loginScreen'); }, 2500);
}
function logoutUser(){
  currentUser = null;
  localStorage.removeItem('mma_user');
  showLoggedOutState();
  closeProfileModal();
  closeProfileMenu();
}
function deleteAccount(){
  if(!confirm('Are you sure you want to delete your account? This cannot be undone.')) return;
  const users = JSON.parse(localStorage.getItem('mma_users')||'[]');
  const filtered = users.filter(u => u.email !== currentUser?.email);
  localStorage.setItem('mma_users', JSON.stringify(filtered));
  logoutUser();
}
// ===== PROFILE MENU =====
function toggleProfileMenu(){
  document.getElementById('profileMenu').classList.toggle('open');
}
function closeProfileMenu(){
  document.getElementById('profileMenu').classList.remove('open');
}
// ===== PROFILE MODAL =====
function openProfileModal(){
  if(!currentUser){ openAuthModal('login'); return; }
  const u = currentUser;
  const initials = (u.firstName[0]||'') + (u.lastName ? u.lastName[0] : '');
  document.getElementById('profileBigAvatar').textContent = initials.toUpperCase() || '👤';
  document.getElementById('profileFullName').textContent = u.firstName + ' ' + (u.lastName||'');
  document.getElementById('profileEmailDisplay').textContent = u.email;
  document.getElementById('profileJoinDate').textContent = '📅 Joined ' + (u.joinDate||'—');
  document.getElementById('pStatFavs').textContent = favourites.length;
  document.getElementById('pStatHistory').textContent = browseHistory.length;
  document.getElementById('pStatQuizzes').textContent = u.quizCount||0;
  document.getElementById('editFirst').value = u.firstName||'';
  document.getElementById('editLast').value = u.lastName||'';
  document.getElementById('editBio').value = u.bio||'';
  document.getElementById('editRegion').value = u.region||'🌍 Worldwide';
  document.getElementById('profileModalOverlay').classList.add('open');
  document.getElementById('profileModalEl').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeProfileModal(){
  document.getElementById('profileModalOverlay').classList.remove('open');
  document.getElementById('profileModalEl').classList.remove('open');
  document.body.style.overflow = '';
}
function saveProfile(){
  if(!currentUser) return;
  currentUser.firstName = document.getElementById('editFirst').value.trim() || currentUser.firstName;
  currentUser.lastName = document.getElementById('editLast').value.trim();
  currentUser.bio = document.getElementById('editBio').value.trim();
  currentUser.region = document.getElementById('editRegion').value;
  localStorage.setItem('mma_user', JSON.stringify(currentUser));
  const users = JSON.parse(localStorage.getItem('mma_users')||'[]');
  const idx = users.findIndex(u=>u.email===currentUser.email);
  if(idx>=0){ users[idx] = {...users[idx], ...currentUser}; localStorage.setItem('mma_users', JSON.stringify(users)); }
  showLoggedInState();
  closeProfileModal();
}
// Close menus on outside click
document.addEventListener('click', e=>{
  if(!e.target.closest('.profile-wrap')) closeProfileMenu();
});
// Init on load
initAuth();
// ════════════════════════════════════════════════════════════════
// HISTORY TIMELINE DATA
// ════════════════════════════════════════════════════════════════
const timelineData = [
  {year:"2700 BC",name:"First Recorded Voyage",who:"Egyptian Pharaoh Sahure",era:"Ancient",color:"#f59e0b",flag:"🇪🇬",desc:"Ancient Egyptians sent naval expeditions to Punt (modern-day Somalia/Eritrea) for incense, ebony, gold and animals. This is the oldest recorded long-distance sea voyage in history.",detail:"The expedition was recorded on the walls of the Sahure mortuary temple. Ships were 20-30 metres long with crews of around 120. Egypt traded cedarwood from Lebanon and conducted sea trade across the Mediterranean and Red Sea."},
  {year:"600 BC",name:"Phoenician Circumnavigation of Africa",who:"Phoenician sailors (commissioned by Pharaoh Necho II)",era:"Ancient",color:"#f59e0b",flag:"🌊",desc:"Herodotus records that Phoenician sailors, hired by Egyptian Pharaoh Necho II, circumnavigated Africa — sailing from the Red Sea down the east coast, around the Cape of Good Hope, and returning via the Mediterranean. A journey of 3 years.",detail:"This account, if true, predates Vasco da Gama's circumnavigation of Africa by 2,100 years. The sailors reportedly stopped each year to plant crops and wait for harvest before continuing. Herodotus himself doubted the story because the sailors reported seeing the sun on their right (north) — which is exactly what you would see in the southern hemisphere."},
  {year:"330 BC",name:"Alexander the Great's Conquests",who:"Alexander III of Macedon",era:"Ancient",color:"#f59e0b",flag:"🇬🇷",desc:"Alexander conquered territories from Greece to northwestern India, covering 33,000 km in 12 years. He established over 20 cities named Alexandria, facilitating trade and cultural exchange across the known world.",detail:"Alexander's campaigns took him through modern-day Turkey, Egypt, Persia (Iran), Afghanistan, Pakistan, and India. He reached the Beas River in Punjab before his army refused to continue east. His conquests spread Greek culture (Hellenism) across the Middle East and Central Asia, creating one of history's most significant cultural exchanges."},
  {year:"138 BC",name:"Zhang Qian Opens the Silk Road",who:"Zhang Qian — Chinese diplomat",era:"Ancient",color:"#f59e0b",flag:"🇨🇳",desc:"Emperor Wu of Han sent diplomat Zhang Qian westward to find allies against the Xiongnu. Zhang Qian reached Central Asia, establishing the diplomatic groundwork for the Silk Road — the 6,400km network of trade routes connecting China to Rome.",detail:"Zhang Qian's two missions (138 BC and 119 BC) took 13 years combined and resulted in captivity for 10+ years. He discovered the Greeks had reached Bactria (Afghanistan) and found markets hungry for Chinese silk. The Silk Road he helped establish carried silk, spices, paper, gunpowder, and Buddhism between East and West for 1,500 years."},
  {year:"1000 AD",name:"Leif Erikson reaches North America",who:"Leif Erikson — Norse Viking",era:"Medieval",color:"#3b82f6",flag:"🇮🇸",desc:"Norse Viking Leif Erikson sailed from Greenland to North America — 500 years before Columbus — establishing a settlement at L'Anse aux Meadows in Newfoundland, Canada. He called it Vinland.",detail:"The site at L'Anse aux Meadows, discovered archaeologically in 1960, confirms Norse presence in North America around 1000 AD. Erikson's crew of 35 overwintered there. The settlement was likely abandoned due to conflict with indigenous peoples (called 'Skraelings' by the Norse). This makes the Norse the first Europeans to set foot in the Americas."},
  {year:"1271",name:"Marco Polo's Journey to China",who:"Marco Polo — Venetian merchant",era:"Medieval",color:"#3b82f6",flag:"🇮🇹",desc:"At age 17, Marco Polo left Venice with his father and uncle for the court of Kublai Khan in China. He spent 24 years in Asia, travelling 24,000 km, and served as an envoy for the Khan across China, India, and Southeast Asia.",detail:"Marco Polo's book 'Il Milione' (The Travels of Marco Polo) described paper money, coal, eyeglasses, a postal system, and cities of millions — concepts unknown in Europe. Christopher Columbus carried an annotated copy of Marco Polo's book on his 1492 voyage. When he reached the Caribbean, Columbus believed he had found the eastern coast of Asia."},
  {year:"1405",name:"Zheng He's Treasure Voyages",who:"Admiral Zheng He — Chinese eunuch admiral",era:"Age of Discovery",color:"#10b981",flag:"🇨🇳",desc:"Admiral Zheng He commanded 7 epic voyages between 1405–1433, leading fleets of up to 317 ships and 28,000 men — 80 years before Columbus. He reached Arabia, East Africa, India, and Southeast Asia, establishing diplomatic ties and trade networks.",detail:"Zheng He's treasure ships were massive — up to 137m long, compared to Columbus's Santa María at 18m. He brought giraffes, zebras and other animals back to China from Africa. His voyages were motivated by trade and diplomacy rather than conquest. After Zheng He's death, China turned inward and burned the naval records — one of history's great 'what ifs'."},
  {year:"1488",name:"Bartholomew Dias rounds Cape of Good Hope",who:"Bartholomew Dias — Portuguese navigator",era:"Age of Discovery",color:"#10b981",flag:"🇵🇹",desc:"Dias became the first European to sail around the southern tip of Africa, naming it Cape Storms (later renamed Cape of Good Hope). He proved a sea route to India was possible, opening the Age of European expansion.",detail:"Dias's crew mutinied after rounding the Cape, forcing him to turn back. Had he continued, he would have reached India — a decade before Vasco da Gama. Dias died at the Cape of Good Hope in 1500 during a storm, on his way to Brazil. The route he opened allowed Portugal to bypass the Ottoman-controlled overland spice routes and dominate the Indian Ocean trade for a century."},
  {year:"1492",name:"Columbus reaches the Americas",who:"Christopher Columbus — Italian navigator for Spain",era:"Age of Discovery",color:"#10b981",flag:"🇪🇸",desc:"Columbus's four voyages established permanent contact between Europe and the Americas, transforming world history. He believed he had found Asia — he died without knowing he had reached a previously unknown continent.",detail:"Columbus made 4 voyages (1492, 1493, 1498, 1502) and reached the Bahamas, Cuba, Hispaniola, Venezuela, Honduras, and Panama. His arrival initiated the Columbian Exchange — a massive transfer of plants, animals, diseases and cultures between the Old and New World. Smallpox, measles and influenza killed 50-90% of indigenous populations within a century."},
  {year:"1497",name:"Vasco da Gama reaches India by sea",who:"Vasco da Gama — Portuguese explorer",era:"Age of Discovery",color:"#10b981",flag:"🇵🇹",desc:"Da Gama became the first European to reach India by sea, sailing around Africa to Calicut (Kozhikode). His 24,000 km round trip opened a direct spice trade route that made Portugal the dominant European power in Asia.",detail:"Da Gama's fleet of 4 ships and 170 men departed Lisbon in July 1497. The cargo he brought back — pepper, cinnamon, cloves and ginger — was worth 60 times the cost of the expedition. The spice trade route destroyed Venice's monopoly on Asian goods and launched Portugal's empire. Da Gama returned in 1502 with 20 warships to enforce Portuguese trade dominance."},
  {year:"1519",name:"Magellan-Elcano first circumnavigation",who:"Ferdinand Magellan & Juan Sebastián Elcano",era:"Age of Discovery",color:"#10b981",flag:"🇪🇸",desc:"The first circumnavigation of Earth proved the planet is round. Of 5 ships and 270 men who departed Spain in 1519, only 1 ship and 18 men returned in 1522. Magellan was killed in the Philippines; Elcano completed the voyage.",detail:"The expedition covered 60,000 km in 3 years. Magellan discovered the Strait of Magellan (southern tip of South America), crossed the Pacific (taking 98 days without sighting land), and reached the Philippines. He was killed in the Battle of Mactan. The voyage conclusively proved Earth is a sphere and established the true scale of the Pacific Ocean."},
  {year:"1535",name:"Jacques Cartier explores Canada",who:"Jacques Cartier — French navigator",era:"Age of Discovery",color:"#10b981",flag:"🇫🇷",desc:"Cartier made three voyages to North America (1534–1542), navigating the St. Lawrence River and claiming Canada for France. He named the region 'Canada' from the Iroquois word 'kanata' meaning village.",detail:"On his second voyage, Cartier sailed 1,600 km up the St. Lawrence River to the Iroquois village of Hochelaga (Montreal). He attempted to establish a colony on his third voyage but failed. His explorations laid the groundwork for French colonial claims in North America that would eventually become New France and modern Canada."},
  {year:"1606",name:"Willem Janszoon — First European to reach Australia",who:"Willem Janszoon — Dutch navigator",era:"Age of Discovery",color:"#10b981",flag:"🇳🇱",desc:"Dutch navigator Willem Janszoon became the first European to land on Australian soil when he charted 320 km of the Cape York Peninsula. He was searching for gold but found an unknown continent instead.",detail:"Janszoon encountered and fought with Aboriginal Australians, killing several. He was followed by 29 other Dutch expeditions before 1644. The Dutch called the continent New Holland. They found it commercially uninteresting (no obvious spices or gold) and left it for the British. Captain James Cook would 'officially' claim Australia for Britain 164 years later in 1770."},
  {year:"1768",name:"Captain Cook's Pacific Voyages",who:"Captain James Cook — British Royal Navy",era:"Scientific Exploration",color:"#8b5cf6",flag:"🇬🇧",desc:"Cook made 3 voyages (1768–1779), mapping New Zealand, the east coast of Australia, Hawaii, and Antarctica's ice shelf. He was the first to sail below the Antarctic Circle and the first European to make contact with Hawaii.",detail:"Cook's first voyage carried 94 men on HMS Endeavour, including botanist Joseph Banks who collected 30,000 plant specimens. On his second voyage, Cook proved there was no large habitable southern continent (Terra Australis). On his third voyage, searching for the Northwest Passage, he discovered Hawaii and was killed there in 1779 in a dispute over a stolen boat."},
  {year:"1804",name:"Lewis & Clark Expedition",who:"Meriwether Lewis & William Clark",era:"Scientific Exploration",color:"#8b5cf6",flag:"🇺🇸",desc:"The Corps of Discovery travelled 12,800 km from St. Louis to the Pacific Ocean and back, exploring the newly purchased Louisiana Territory. They documented 178 new plant species and 122 new animal species.",detail:"President Jefferson commissioned the expedition after the Louisiana Purchase doubled US territory. The party of 33 people included Sacagawea, a Shoshone woman whose knowledge of the terrain and languages was crucial. They were the first Americans to cross the continent, establishing diplomatic relations with over 50 Indigenous tribes and mapping the Missouri and Columbia Rivers."},
  {year:"1831",name:"Darwin's Voyage on HMS Beagle",who:"Charles Darwin — British naturalist",era:"Scientific Exploration",color:"#8b5cf6",flag:"🇬🇧",desc:"The 5-year voyage of HMS Beagle carried Darwin around South America and to the Galapagos Islands, where unique wildlife inspired his theory of evolution by natural selection — the most important idea in the history of biology.",detail:"Darwin joined the Beagle at age 22 as the ship's naturalist. In the Galápagos, he observed 14 species of finches that had evolved different beaks from a common ancestor — key evidence for natural selection. He collected 1,500 specimens. His book 'On the Origin of Species' (1859) transformed science and human understanding. Darwin suffered lifelong health problems he believed resulted from a tropical illness contracted during the voyage."},
  {year:"1909",name:"Robert Peary reaches the North Pole",who:"Robert Peary & Matthew Henson",era:"Polar Exploration",color:"#06b6d4",flag:"🇺🇸",desc:"American explorer Robert Peary and African-American navigator Matthew Henson claimed to be the first to reach the geographic North Pole after 8 expeditions spanning 23 years. The claim remains contested.",detail:"Henson, who had mastered Inuit languages and dog sledding, was arguably the more skilled polar navigator. He reached the pole position alongside 4 Inuit guides — Ootah, Egingwah, Seeglo, and Ooqueah — with Peary arriving 45 minutes later. Frederick Cook claimed to have reached the Pole a year earlier in 1908, creating one of exploration's greatest controversies. GPS technology later confirmed Peary's route fell short by 60-100 km."},
  {year:"1911",name:"Roald Amundsen reaches South Pole",who:"Roald Amundsen — Norwegian explorer",era:"Polar Exploration",color:"#06b6d4",flag:"🇳🇴",desc:"Amundsen led the first expedition to reach the South Pole on 14 December 1911, beating British competitor Robert Falcon Scott by 34 days. Scott's entire party died on the return journey.",detail:"Amundsen's success was due to meticulous planning: he used sled dogs (later eating them for food), lightweight equipment, and Inuit techniques. Scott's use of motorised sledges and ponies (both failed) contributed to his defeat. Scott's journal entries, found alongside his frozen body, create one of history's most poignant accounts of failure and courage. The South Pole station is now named Amundsen-Scott."},
  {year:"1953",name:"Edmund Hillary & Tenzing Norgay summit Everest",who:"Edmund Hillary & Tenzing Norgay",era:"Modern Exploration",color:"#ec4899",flag:"🇳🇵",desc:"New Zealander Edmund Hillary and Nepali Sherpa Tenzing Norgay became the first humans to stand on the summit of Mount Everest — the world's highest point at 8,848m. They spent 15 minutes at the summit.",detail:"Hillary and Norgay reached the summit at 11:30 AM on 29 May 1953. The news reached London just in time for Queen Elizabeth II's coronation. When asked who reached the summit first, both refused to reveal the answer to preserve their friendship. Norgay later privately said Hillary stepped up first. Hillary became a New Zealand national hero; Norgay received the George Medal. Today 600+ people summit annually."},
  {year:"1961",name:"Yuri Gagarin — First Human in Space",who:"Yuri Gagarin — Soviet cosmonaut",era:"Space Age",color:"#f59e0b",flag:"🇷🇺",desc:"Soviet cosmonaut Yuri Gagarin became the first human to travel to space on 12 April 1961, completing one orbit of Earth in 108 minutes aboard Vostok 1. His famous words: 'The Earth is blue. How wonderful. It is amazing.'",detail:"Gagarin was chosen from 20 candidates partly for his small size (he fit the capsule perfectly) and for his calm demeanour in psychological tests. He had no control over the spacecraft — it was fully automated. If Vostok 1 had failed to deorbit, he carried a suicide pill. Gagarin died in a mysterious MiG-15 training crash in 1968, aged 34. His orbit time remains one of the most significant moments in human history."},
  {year:"1969",name:"Apollo 11 — Moon Landing",who:"Neil Armstrong, Buzz Aldrin & Michael Collins",era:"Space Age",color:"#f59e0b",flag:"🇺🇸",desc:"Neil Armstrong became the first human to walk on the Moon on 20 July 1969, watched by 600 million people — 20% of humanity. His words: 'That's one small step for man, one giant leap for mankind.'",detail:"Armstrong and Aldrin spent 2 hours 31 minutes on the lunar surface, collecting 21.5 kg of moon rock and deploying scientific instruments. Collins orbited alone in the command module. The Saturn V rocket that launched them was 110m tall and the most powerful machine ever built. The Apollo program employed 400,000 people and cost $25.4 billion ($180 billion in 2024 dollars). Six more missions landed on the Moon through 1972."},
  {year:"2012",name:"Felix Baumgartner's Stratospheric Jump",who:"Felix Baumgartner — Austrian skydiver",era:"Modern Exploration",color:"#ec4899",flag:"🇦🇹",desc:"Felix Baumgartner jumped from a helium balloon at 39,045m — the edge of space — becoming the first human to break the sound barrier in freefall, reaching 1,357.64 km/h (Mach 1.25) during a 4-minute 20-second freefall.",detail:"Baumgartner wore a pressurised suit to survive temperatures of -68°C and near-vacuum. The jump was watched live by 8 million people on YouTube — a record at the time. He almost entered a fatal spin at 12km altitude but recovered. The jump provided data for NASA on high-altitude escape systems and pressure suits for future space missions."},
];
let timelineFilter = 'All';
function renderTimeline(){
  const filtersEl = document.getElementById('timelineFilters');
  if(filtersEl&&!filtersEl.children.length){
    ['All','Ancient','Medieval','Age of Discovery','Scientific Exploration','Polar Exploration','Space Age','Modern Exploration'].forEach(era=>{
      const btn = document.createElement('button');
      btn.className = 'filter-chip' + (era==='All'?' active-chip':'');
      btn.textContent = era;
      btn.onclick = ()=>{ timelineFilter=era; document.querySelectorAll('#timelineFilters .filter-chip').forEach(b=>b.classList.remove('active-chip')); btn.classList.add('active-chip'); buildTimeline(); };
      filtersEl.appendChild(btn);
    });
  }
  buildTimeline();
}
function buildTimeline(){
  const el = document.getElementById('timelineContent');
  if(!el) return;
  const filtered = timelineFilter==='All' ? timelineData : timelineData.filter(t=>t.era===timelineFilter);
  const eraColors = {Ancient:'#f59e0b','Medieval':'#3b82f6','Age of Discovery':'#10b981','Scientific Exploration':'#8b5cf6','Polar Exploration':'#06b6d4','Space Age':'#f59e0b','Modern Exploration':'#ec4899'};
  el.innerHTML = `<div class="timeline-wrap">${filtered.map((t,i)=>`
    <div class="tl-item">
      <div class="tl-dot" style="background:${eraColors[t.era]||'var(--accent)'}; box-shadow:0 0 0 2px ${eraColors[t.era]||'var(--accent)'}"></div>
      <div class="tl-card" onclick="openTimelineDetail(${timelineData.indexOf(t)})">
        <div style="display:flex;align-items:center;gap:.6rem;margin-bottom:.3rem;flex-wrap:wrap">
          <div class="tl-year">${t.year}</div>
          <span class="tl-era" style="background:${eraColors[t.era]||'var(--accent)'}18;color:${eraColors[t.era]||'var(--accent)'};border:1px solid ${eraColors[t.era]||'var(--accent)'}40">${t.era}</span>
          <span style="font-size:1.1rem">${t.flag}</span>
        </div>
        <div class="tl-name">${t.name}</div>
        <div class="tl-who">👤 ${t.who}</div>
        <div class="tl-desc">${t.desc}</div>
        <div class="card-tap-hint">Tap for full story</div>
      </div>
    </div>`).join('')}</div>`;
}
function openTimelineDetail(idx){
  const t = timelineData[idx];
  const eraColors = {Ancient:'#f59e0b','Medieval':'#3b82f6','Age of Discovery':'#10b981','Scientific Exploration':'#8b5cf6','Polar Exploration':'#06b6d4','Space Age':'#f59e0b','Modern Exploration':'#ec4899'};
  const col = eraColors[t.era]||'var(--accent)';
  openExpModal(t.flag, t.name, t.year + ' · ' + t.who,
`<div class="exp-modal-meta">
<span class="exp-meta-pill">📅 ${t.year}</span>
<span class="exp-meta-pill" style="background:${col}18;color:${col};border-color:${col}40">${t.era}</span>
<span class="exp-meta-pill">👤 ${t.who}</span>
</div>
<div class="exp-modal-desc">${t.desc}</div>
    <div class="exp-modal-fact"><strong>📖 Full Story</strong>${t.detail}</div>`
  );
}
// ════════════════════════════════════════════════════════════════
// COUNTRY COMPARE
// ════════════════════════════════════════════════════════════════
let compareA = null, compareB = null;
function renderCompare(){
  const el = document.getElementById('compareContent');
  if(!el || el.children.length > 0) return;
  const opts = countries.map(c=>`<option value="${c.name}">${c.flag} ${c.name}</option>`).join('');
el.innerHTML = `
<div class="compare-selectors">
<select class="compare-select" id="compareSelA" onchange="runCompare()">${opts}</select>
<div class="compare-vs">VS</div>
<select class="compare-select" id="compareSelB" onchange="runCompare()">${opts}</select>
</div>
    <div id="compareResult"></div>`;
  document.getElementById('compareSelA').value = 'India';
  document.getElementById('compareSelB').value = 'China';
  runCompare();
}
function runCompare(){
  const nameA = document.getElementById('compareSelA').value;
  const nameB = document.getElementById('compareSelB').value;
  compareA = countries.find(c=>c.name===nameA);
  compareB = countries.find(c=>c.name===nameB);
  if(!compareA||!compareB) return;
  const rows = [
    {label:'🏙️ Capital',a:compareA.capital,b:compareB.capital},
    {label:'🌍 Region',a:compareA.region,b:compareB.region},
    {label:'👥 Population',a:compareA.population,b:compareB.population},
    {label:'📐 Area',a:compareA.area,b:compareB.area},
    {label:'💰 GDP',a:compareA.gdp,b:compareB.gdp},
    {label:'🌡️ Climate',a:compareA.climate,b:compareB.climate},
    {label:'🗣️ Language',a:compareA.language,b:compareB.language},
    {label:'💱 Currency',a:compareA.currency,b:compareB.currency},
    {label:'⏰ Timezone',a:compareA.timezone,b:compareB.timezone},
    {label:'🏛️ Government',a:compareA.government,b:compareB.government},
    {label:'🗓️ Independence',a:compareA.independence,b:compareB.independence},
    {label:'✝️ Religion',a:compareA.religion,b:compareB.religion},
    {label:'⚽ Sport',a:compareA.sport,b:compareB.sport},
    {label:'🍽️ Food',a:compareA.food,b:compareB.food},
    {label:'🏔️ Landmark',a:compareA.landmark,b:compareB.landmark},
  ];
  const result = document.getElementById('compareResult');
result.innerHTML = `
<div class="compare-grid">
<div class="compare-col">
<div class="compare-col-header">
<div class="compare-col-flag">${compareA.flag}</div>
<div class="compare-col-name">${compareA.name}</div>
</div>
${rows.map(r=>`<div class="compare-row"><div class="compare-label">${r.label}</div><div class="compare-val">${r.a}</div></div>`).join('')}
</div>
<div class="compare-col">
<div class="compare-col-header">
<div class="compare-col-flag">${compareB.flag}</div>
<div class="compare-col-name">${compareB.name}</div>
</div>
${rows.map(r=>`<div class="compare-row"><div class="compare-label">${r.label}</div><div class="compare-val">${r.b}</div></div>`).join('')}
</div>
</div>
<div style="margin-top:1rem;padding:.9rem 1rem;background:var(--surface2);border:1px solid var(--border);border-radius:14px;font-size:.77rem;color:var(--text2);line-height:1.6">
💡 <strong>Fun Fact about ${compareA.name}:</strong> ${compareA.funfact}
<br><br>💡 <strong>Fun Fact about ${compareB.name}:</strong> ${compareB.funfact}
    </div>`;
}
// ════════════════════════════════════════════════════════════════
// WORLD ORGANIZATIONS DATA
// ════════════════════════════════════════════════════════════════
const orgsData = [
  {logo:"🌐",abbr:"UN",name:"United Nations",founded:"1945",members:"193 member states",hq:"New York, USA",cat:"Political",desc:"The primary intergovernmental organisation for international peace, security and cooperation. Established after WWII to prevent future wars. Its 6 main bodies include the Security Council, General Assembly and International Court of Justice.",detail:"The UN has 15 agencies including WHO, UNESCO, UNICEF and FAO. It has authorised 71 peacekeeping operations, with 87,000 currently deployed in 13 missions. The Security Council has 5 permanent members (USA, Russia, China, UK, France) each with veto power — a source of ongoing controversy."},
  {logo:"💶",abbr:"EU",name:"European Union",founded:"1993 (EEC 1957)",members:"27 member states",hq:"Brussels, Belgium",cat:"Political",desc:"A political and economic union of 27 European countries operating a single market, common currency (Eurozone), freedom of movement, and common policies on trade and security. The EU is the world's largest trading bloc.",detail:"The EU was born from the 1957 Treaty of Rome creating the EEC. The Eurozone has 20 members using the euro. The EU has won the Nobel Peace Prize (2012). Brexit saw the UK leave in 2020. EU GDP of $17.9 trillion makes it the world's second largest economy after the USA."},
  {logo:"🏦",abbr:"IMF",name:"International Monetary Fund",founded:"1944",members:"190 member states",hq:"Washington D.C., USA",cat:"Economic",desc:"The IMF promotes international monetary cooperation and financial stability, monitoring global economic trends and providing loans to countries in financial difficulty. It manages the Special Drawing Rights (SDR) reserve currency.",detail:"Founded at the Bretton Woods Conference that also created the World Bank. The IMF provides conditional loans requiring economic reforms (structural adjustment). It has been criticised for imposing harsh austerity measures. Its largest shareholders are the USA (17.4% voting power), Japan, China, Germany and France."},
  {logo:"💵",abbr:"WB",name:"World Bank",founded:"1944",members:"189 member states",hq:"Washington D.C., USA",cat:"Economic",desc:"The World Bank Group provides financial and technical assistance for development in developing countries. Its goal is to reduce poverty and promote sustainable development. It lends approximately $50 billion annually.",detail:"The World Bank consists of 5 institutions including IBRD and IDA. It has financed over 12,000 development projects across 100+ countries. Projects include building roads, schools, hospitals, dams and power plants. Critics argue its conditions perpetuate dependency, while supporters say it has lifted millions from poverty."},
  {logo:"📈",abbr:"WTO",name:"World Trade Organization",founded:"1995",members:"164 member states",hq:"Geneva, Switzerland",cat:"Economic",desc:"The WTO oversees international trade rules and settles trade disputes between nations. It replaced the GATT (General Agreement on Tariffs and Trade) and aims to ensure trade flows smoothly and freely.",detail:"The WTO's dispute settlement mechanism has handled 600+ cases. The US-China trade war and Brexit created major challenges. The Doha Development Round of negotiations has been stalled since 2001. China joined in 2001, dramatically reshaping global trade. The WTO enforces commitments on tariffs, subsidies, intellectual property and market access."},
  {logo:"🏥",abbr:"WHO",name:"World Health Organization",founded:"1948",members:"194 member states",hq:"Geneva, Switzerland",cat:"Humanitarian",desc:"The UN agency responsible for international public health. WHO coordinates responses to pandemics, sets health standards, and promotes universal health coverage. It directed responses to COVID-19, Ebola, SARS, and polio eradication efforts.",detail:"WHO has been central to eradicating smallpox (1980) — the only human disease ever eradicated. It has reduced polio cases by 99.9%. COVID-19 revealed both WHO's importance and limitations — its dependence on member state funding and China's influence became controversial. Annual budget of approximately $6 billion."},
  {logo:"✈️",abbr:"NATO",name:"North Atlantic Treaty Organization",founded:"1949",members:"32 member states",hq:"Brussels, Belgium",cat:"Military",desc:"A military alliance of North American and European nations committed to collective defence. Article 5 — an attack on one is an attack on all — has only been invoked once, after the 9/11 attacks.",detail:"NATO was founded to counter Soviet expansion. Its Article 5 has been invoked only once (9/11 2001). Finland and Sweden joined in 2023-24 due to Russia's invasion of Ukraine. NATO has 3.5 million active military personnel and a combined defence budget exceeding $1.2 trillion. Russia's 2022 invasion of Ukraine triggered NATO's largest military mobilisation since the Cold War."},
  {logo:"🛢️",abbr:"OPEC",name:"Organization of Petroleum Exporting Countries",founded:"1960",members:"13 member states",hq:"Vienna, Austria",cat:"Economic",desc:"OPEC coordinates petroleum production policies among major oil-exporting nations, seeking to stabilise oil markets and secure a steady income to member states. It controls 80% of proven global oil reserves.",detail:"OPEC was founded by Iraq, Iran, Kuwait, Saudi Arabia and Venezuela. The 1973 oil embargo (in response to US support for Israel) caused a global energy crisis. Saudi Arabia is the dominant member controlling production cuts. OPEC+ (with Russia) now coordinates to manage global oil prices. Combined GDP of members exceeds $7 trillion."},
  {logo:"🤝",abbr:"ASEAN",name:"Association of Southeast Asian Nations",founded:"1967",members:"10 member states",hq:"Jakarta, Indonesia",cat:"Political",desc:"A regional intergovernmental organisation promoting economic growth, social progress and political stability in Southeast Asia. The ASEAN bloc has a combined GDP of $3.6 trillion and population of 680 million.",detail:"ASEAN was founded in 1967 by Indonesia, Malaysia, Philippines, Singapore and Thailand partly to resist communist expansion. It has since expanded to 10 members. The ASEAN Free Trade Area (AFTA) has significantly increased intra-regional trade. ASEAN's consensus-based decision making is seen as both a strength (stability) and weakness (slow to act on human rights abuses)."},
  {logo:"🌍",abbr:"AU",name:"African Union",founded:"2002",members:"55 member states",hq:"Addis Ababa, Ethiopia",cat:"Political",desc:"The continental union of African countries promoting unity, peace, security, democratic governance and development across Africa. It replaced the Organisation of African Unity (OAU) in 2002.",detail:"The AU's flagship project is Agenda 2063 — Africa's development blueprint. Challenges include conflicts (Mali, Sudan, Ethiopia), coups and democratic backsliding. The African Continental Free Trade Area (AfCFTA) launched in 2021 creates the world's largest free trade area by country count. Africa has 54 member states — more than any other regional organisation."},
  {logo:"⚗️",abbr:"IAEA",name:"International Atomic Energy Agency",founded:"1957",members:"178 member states",hq:"Vienna, Austria",cat:"Scientific",desc:"The international centre for nuclear cooperation, promoting the safe and peaceful use of nuclear technology while ensuring nuclear weapons are not developed. The IAEA conducts inspections to verify nuclear non-proliferation.",detail:"The IAEA was awarded the Nobel Peace Prize in 2005. It has conducted 190+ inspections annually in 90+ countries. Key crises include North Korea's withdrawal from inspections (2003) and the Iran nuclear deal (JCPOA). The IAEA played a central role during the Fukushima disaster (2011) and monitors Ukraine's Zaporizhzhia nuclear plant."},
  {logo:"📚",abbr:"UNESCO",name:"UN Educational, Scientific and Cultural Organization",founded:"1945",members:"193 member states",hq:"Paris, France",cat:"Humanitarian",desc:"UNESCO promotes international collaboration in education, science and culture. It coordinates over 1,000 World Heritage Sites, the Education for All movement, and press freedom protections worldwide.",detail:"UNESCO's World Heritage List includes 1,199 sites in 168 countries. It promotes literacy, scientific cooperation and cultural preservation. The USA withdrew twice (1984, 2017) over perceived bias against Israel. China is the largest contributor after the USA's withdrawal. UNESCO coordinates the Memory of the World programme preserving significant documentary heritage."},
  {logo:"🌿",abbr:"UNEP",name:"UN Environment Programme",founded:"1972",members:"193 member states",hq:"Nairobi, Kenya",cat:"Scientific",desc:"The leading global environmental authority, setting the global environmental agenda, promoting sustainable development and acting as an authoritative advocate for the environment.",detail:"UNEP was established after the Stockholm Conference in 1972 and is the only major UN body headquartered in Africa. It coordinates international environmental action including the Paris Agreement on climate change. UNEP's reports on deforestation, ocean pollution, biodiversity loss and climate change form the scientific basis for international environmental policy."},
  {logo:"🏃",abbr:"IOC",name:"International Olympic Committee",founded:"1894",members:"206 National Olympic Committees",hq:"Lausanne, Switzerland",cat:"Cultural",desc:"The supreme authority of the Olympic Movement, which organises the Summer and Winter Olympic Games every four years. The Olympics bring together 200+ nations in the world's largest international sporting event.",detail:"The IOC was founded by Pierre de Coubertin to revive the ancient Greek Olympics. The modern Olympics began in 1896 in Athens. The Games have been used politically — boycotts, terrorist attacks (1972 Munich), doping scandals. The IOC has been criticised for corruption (Salt Lake City 2002 bribery scandal) and for awarding Games to authoritarian states. Revenue exceeds $8 billion per Olympic cycle."},
  {logo:"🏆",abbr:"FIFA",name:"International Federation of Association Football",founded:"1904",members:"211 member associations",hq:"Zurich, Switzerland",cat:"Cultural",desc:"The governing body of association football (soccer), the world's most popular sport. FIFA organises the World Cup every 4 years — the most watched sporting event in human history. The 2022 Qatar World Cup drew 5 billion viewers.",detail:"FIFA has more member nations than the UN. The World Cup is the most watched single sporting event — the 2022 final between Argentina and France drew 1.5 billion viewers. FIFA has been plagued by corruption scandals including the 2015 FIFA scandal that resulted in 47 indictments. The Women's World Cup has grown dramatically, with the 2023 tournament in Australia/New Zealand drawing record global audiences."},
  {logo:"🔬",abbr:"CERN",name:"European Organisation for Nuclear Research",founded:"1954",members:"23 member states + 10 associates",hq:"Geneva, Switzerland",cat:"Scientific",desc:"The world's largest and most powerful particle physics laboratory. CERN operates the Large Hadron Collider (LHC), a 27km circular tunnel where protons are accelerated to 99.9999991% the speed of light. Scientists from 100+ countries collaborate here.",detail:"CERN invented the World Wide Web (Tim Berners-Lee, 1989) as an internal information system. The Higgs boson was discovered here in 2012, confirming the Standard Model of particle physics. The LHC collides 600 million proton pairs per second. Current experiments search for dark matter, extra dimensions and antimatter. CERN's annual budget is $1.5 billion."},
];
let orgsFilter = 'All';
function renderOrgs(){
  const filtersEl = document.getElementById('orgsFilters');
  if(filtersEl&&!filtersEl.children.length){
    ['All','Political','Economic','Military','Humanitarian','Scientific','Cultural'].forEach(cat=>{
      const btn = document.createElement('button');
      btn.className = 'filter-chip' + (cat==='All'?' active-chip':'');
      btn.textContent = cat;
      btn.onclick = ()=>{ orgsFilter=cat; document.querySelectorAll('#orgsFilters .filter-chip').forEach(b=>b.classList.remove('active-chip')); btn.classList.add('active-chip'); buildOrgs(); };
      filtersEl.appendChild(btn);
    });
  }
  buildOrgs();
}
function buildOrgs(){
  const grid = document.getElementById('orgsGrid');
  if(!grid) return;
  const filtered = orgsFilter==='All' ? orgsData : orgsData.filter(o=>o.cat===orgsFilter);
grid.innerHTML = filtered.map((o,i)=>`
<div class="org-card" onclick="openOrgDetail(${orgsData.indexOf(o)})">
<div class="org-logo">${o.logo}</div>
<div class="org-abbr">${o.abbr}</div>
<div class="org-name">${o.name}</div>
<div class="org-founded">📅 Founded: ${o.founded} · 🏢 ${o.hq}</div>
<div class="org-desc">${o.desc}</div>
<span class="org-members">👥 ${o.members}</span>
<div class="card-tap-hint">Tap to learn more</div>
    </div>`).join('');
}
function openOrgDetail(idx){
  const o = orgsData[idx];
  const catColors = {Political:'#3b82f6',Economic:'#10b981',Military:'#ef4444',Humanitarian:'#f59e0b',Scientific:'#8b5cf6',Cultural:'#ec4899'};
  const col = catColors[o.cat]||'var(--accent)';
  openExpModal(o.logo, o.name, o.abbr + ' · ' + o.founded,
`<div class="exp-modal-meta">
<span class="exp-meta-pill">📅 Founded ${o.founded}</span>
<span class="exp-meta-pill">👥 ${o.members}</span>
<span class="exp-meta-pill">🏢 ${o.hq}</span>
<span class="exp-meta-pill" style="background:${col}18;color:${col};border-color:${col}40">${o.cat}</span>
</div>
<div class="exp-modal-desc">${o.desc}</div>
    <div class="exp-modal-fact"><strong>🔍 Deep Dive</strong>${o.detail}</div>`
  );
}
// ════════════════════════════════════════════════════════════════
// FOODS OF THE WORLD DATA
// ════════════════════════════════════════════════════════════════
const foodsData = [
  {emoji:"🍜",name:"Ramen",origin:"Japan 🇯🇵",region:"Asia",cat:"Noodles",tags:["Umami","Broth","Noodles"],desc:"Japanese noodle soup with a deeply flavoured broth (tonkotsu, miso, soy or shio), wheat noodles, and toppings including chashu pork, soft-boiled egg, nori and bamboo shoots.",detail:"Ramen was introduced to Japan by Chinese immigrants in the late 19th century. Tokyo has over 10,000 ramen restaurants. The Shin-Yokohama Ramen Museum (opened 1994) recreates a 1958 Tokyo cityscape inside. Instant ramen was invented by Momofuku Ando in 1958 and is now consumed 100 billion times annually worldwide. Tonkotsu broth is made by boiling pork bones for 12+ hours."},
  {emoji:"🍕",name:"Pizza Napoletana",origin:"Italy 🇮🇹",region:"Europe",cat:"Bread & Dough",tags:["UNESCO","Wood-fired","Tomato"],desc:"Authentic Neapolitan pizza is made with San Marzano tomatoes, buffalo mozzarella, fresh basil and extra virgin olive oil, cooked in a wood-fired oven at 485°C for 60-90 seconds. UNESCO-listed traditional knowledge.",detail:"Naples baker Raffaele Esposito created the modern pizza in 1889 for Queen Margherita. The Margherita (tomato, mozzarella, basil) represents the Italian flag. The Associazione Verace Pizza Napoletana (AVPN) has strict rules: dough must rise 8 hours, no rolling pin allowed — only hand-stretching. There are approximately 5 billion pizzas consumed annually worldwide."},
  {emoji:"🍣",name:"Sushi",origin:"Japan 🇯🇵",region:"Asia",cat:"Seafood",tags:["Raw Fish","Rice","Vinegar"],desc:"Vinegared rice paired with raw or cooked seafood, vegetables and occasionally tropical fruits. Nigiri (hand-pressed), maki (rolled), temaki (hand-rolled cone) and sashimi (just the fish, no rice) are main varieties.",detail:"Sushi originated as a fermented fish preservation method in Southeast Asia 1,000 years ago. Edo-style sushi (modern sushi) developed in 1820s Tokyo as fast food sold at street stalls. The 'California roll' (avocado + crab) was invented in LA in the 1960s to make sushi accessible to Americans. Japan has 45,000+ sushi restaurants. Bluefin tuna has declined 97% from overfishing partly driven by sushi demand."},
  {emoji:"🥘",name:"Paella",origin:"Spain 🇪🇸",region:"Europe",cat:"Rice",tags:["Saffron","Seafood","Valencia"],desc:"Spain's national dish from Valencia — short-grain rice cooked in a wide shallow pan with saffron, olive oil, vegetables and either seafood, chicken, rabbit or a combination. The iconic socarrat (caramelised rice crust) is the mark of a good paella.",detail:"Paella originated as a field workers' lunch in 18th century Valencia, cooked over open fires using rice, vegetables, and whatever animals were available — snails, rabbit, chicken. The word paella is Valencian for 'pan'. Authentic Valencian paella has no seafood — that is a tourist adaptation. World Paella Day is celebrated on 20 September. The world's largest paella (8,000 servings) was cooked in 2001."},
  {emoji:"🌮",name:"Tacos",origin:"Mexico 🇲🇽",region:"Americas",cat:"Street Food",tags:["Tortilla","Street Food","Salsa"],desc:"Mexico's most iconic street food — corn or flour tortillas filled with meats (al pastor, carnitas, barbacoa), topped with onion, cilantro, lime and salsa. Originating with pre-Columbian Aztec civilisation.",detail:"The word 'taco' appeared in print in 1905, but the concept predates European contact. Al pastor (pork marinated with dried chillies) was influenced by Lebanese immigrants who brought the shawarma technique. Mexico City has an estimated 60,000 taco vendors. Americans eat 4.5 billion tacos per year. The Taco Bell chain bears no resemblance to authentic Mexican tacos."},
  {emoji:"🍛",name:"Chicken Tikka Masala",origin:"India/UK 🇮🇳🇬🇧",region:"Asia",cat:"Curry",tags:["Curry","Tandoor","Fusion"],desc:"Marinated grilled chicken in a creamy spiced tomato sauce. Beloved worldwide, it is arguably Britain's national dish — invented either in Glasgow in the 1970s or by Indian chefs adapting the original for British customers who wanted sauce.",detail:"Ali Ahmed Aslam of Shish Mahal restaurant in Glasgow claims to have invented CTM in the 1970s by adding tomato soup and cream to tandoori chicken for a bus driver who complained it was too dry. India disputes British ownership. Either way, it represents the perfect fusion of subcontinental cooking with Western preferences. The UK consumes 23 million portions annually, generating £5 billion."},
  {emoji:"🥩",name:"Brazilian Churrasco",origin:"Brazil 🇧🇷",region:"Americas",cat:"Grilled Meat",tags:["BBQ","Gaucho","Beef"],desc:"Traditional Brazilian BBQ featuring various cuts of meat (picanha, fraldinha, costela) skewered on large swords and slow-roasted over charcoal. The churrascaria (BBQ restaurant) tradition originated with the gaúcho cowboys of Rio Grande do Sul.",detail:"Gaúcho cowboys in southern Brazil cooked meat over open fires during cattle drives in the 17th century. Rodízio-style (unlimited meat tableside service) was invented in Curitiba in the 1950s. Brazil is the world's largest beef exporter. The picanha (rump cap) is the most prized cut. The Fogo de Chão chain has brought the churrascaria tradition to 60 restaurants across the Americas."},
  {emoji:"🫕",name:"Tagine",origin:"Morocco 🇲🇦",region:"Africa",cat:"Stew",tags:["Slow-cooked","Spices","Berber"],desc:"A slow-cooked Moroccan stew named after the distinctive conical clay pot it is cooked in. Common versions include lamb with preserved lemons and olives, chicken with apricots, or vegetable. Flavoured with ras el hanout (a blend of 20+ spices).",detail:"The tagine cooking method dates to the Abbasid Caliphate in the 9th century. The conical lid traps steam that condenses and drips back onto the food — ancient slow-cooker technology. Ras el hanout translates as 'head of the shop' — meaning the best spices available. Moroccan cuisine is considered one of the world's top five most complex cuisines, alongside French, Chinese, Indian and Japanese."},
  {emoji:"🥗",name:"Mezze",origin:"Lebanon/Turkey/Greece 🇱🇧",region:"Asia",cat:"Sharing Plates",tags:["Sharing","Levantine","Dips"],desc:"A selection of small hot and cold dishes served together as an appetiser or full meal across the Middle East and Mediterranean. Includes hummus, baba ganoush, tabbouleh, fattoush, falafel, stuffed grape leaves and kibbeh.",detail:"Mezze culture emphasises communal sharing and hospitality. The word mezze comes from the Persian and Ottoman word for 'taste' or 'bite'. Lebanese cuisine is considered the pinnacle of mezze culture. Hummus alone is a subject of intense national pride across the region — Lebanon and Israel have had legal disputes over the right to claim it. Mezze spread globally through Lebanese diaspora communities."},
  {emoji:"🍲",name:"Pho",origin:"Vietnam 🇻🇳",region:"Asia",cat:"Soup",tags:["Broth","Fresh Herbs","Street Food"],desc:"Vietnam's national dish — a fragrant rice noodle soup with slow-cooked beef or chicken broth flavoured with star anise, cinnamon, ginger and onion. Served with fresh herbs, bean sprouts, lime and hoisin or Sriracha sauces.",detail:"Pho originated in Nam Định province in northern Vietnam in the early 20th century, likely influenced by both Chinese and French cooking (pot-au-feu, the French beef broth). The broth is simmered for 6-12 hours. The pronunciation is closer to 'fuh' than 'foh'. Vietnamese immigrants spread pho globally after the Vietnam War. There are now 1,000+ pho restaurants in the USA alone."},
  {emoji:"🍲",name:"Ethiopian Injera",origin:"Ethiopia 🇪🇹",region:"Africa",cat:"Bread",tags:["Fermented","Communal","Teff"],desc:"A spongy sourdough flatbread made from fermented teff (an ancient Ethiopian grain). Injera serves as both plate and utensil — stews and salads are placed on top and torn-off pieces are used to scoop up food.",detail:"Teff has been cultivated in Ethiopia for 5,000 years and is one of the world's oldest cultivated grains. Injera's fermentation (2-3 days) gives it a distinctive tangy flavour and high nutritional value. Ethiopian dining is communal — everyone eats from the same tray. The 'mesob' is a traditional woven basket-table from which injera is served. Ethiopia is one of the most vegetarian-friendly cuisines due to Orthodox Christian fasting days."},
  {emoji:"🧆",name:"Falafel",origin:"Egypt/Levant 🇪🇬",region:"Africa",cat:"Street Food",tags:["Chickpeas","Fried","Vegetarian"],desc:"Deep-fried balls or patties made from ground chickpeas or fava beans, herbs and spices. A staple street food across the Middle East and North Africa. Served in pita with tahini, salad and pickles.",detail:"Falafel's origins are disputed — Egypt claims it (using fava beans in the original ta'amiya), while the Levant claims it (using chickpeas). It has been a Coptic Christian food for Lent for over 1,000 years. Israel has incorporated falafel so thoroughly into its cuisine that it is considered an Israeli national food — a source of cultural dispute with Arab neighbours. The global falafel market is worth $4 billion annually."},
  {emoji:"🍤",name:"Tempura",origin:"Japan 🇯🇵",region:"Asia",cat:"Fried",tags:["Battered","Portuguese","Technique"],desc:"Lightly battered and deep-fried seafood and vegetables. The incredibly light, crispy batter is made with cold water and minimal mixing to prevent gluten development. Served with tsuyu dipping sauce.",detail:"Tempura was introduced to Japan by Portuguese Jesuit missionaries in the 16th century — the word comes from the Latin 'tempora' (time, referring to Lent fasting days when fish was eaten). Japanese chefs perfected the technique with ice-cold water and rice flour. The secret is temperature contrast — cold batter into hot oil creates maximum crispiness. Tempura restaurants can charge $300+ per person for the finest kaiseki versions."},
  {emoji:"🥟",name:"Dumplings (Jiaozi)",origin:"China 🇨🇳",region:"Asia",cat:"Dumplings",tags:["Steamed","New Year","Folded"],desc:"Chinese dumplings with thin dough wrappers filled with pork, cabbage, chives, shrimp or vegetables. Boiled (shuijiao), steamed (zhengiao) or pan-fried (guotie/potstickers). Central to Chinese New Year celebrations.",detail:"Jiaozi have been eaten in China for over 1,800 years. Legend says they were invented by physician Zhang Zhongjing to treat frostbitten ears (the shape resembles an ear). During Chinese New Year, families make jiaozi together — it is said that a coin hidden inside brings luck to whoever finds it. The way the dumpling is folded (over 30 regional variations) reveals the cook's origin. Globally, dumplings include pierogi, gyoza, momo, samosa and many more."},
  {emoji:"🥩",name:"Argentine Asado",origin:"Argentina 🇦🇷",region:"Americas",cat:"Grilled Meat",tags:["BBQ","Beef","Gaucho"],desc:"Argentina's sacred BBQ tradition — slow-grilling various cuts of beef over a wood fire on a parrilla (iron grill) or asador (open spit). The ritual can last 5-6 hours and is a fundamental social institution.",detail:"Argentina has the world's highest per-capita beef consumption at 50kg per person annually. The gaucho (Argentine cowboy) tradition of cooking meat over open fires dates to the 17th century. Beef cuts used include asado de tira (short ribs), vacío (flank steak), tira de asado, and mollejas (sweetbreads). The asado is a social event as much as a meal — the asador (grill master) is a position of honour. Adding vegetables to an asado is considered highly inappropriate."},
  {emoji:"🍱",name:"Bento",origin:"Japan 🇯🇵",region:"Asia",cat:"Packed Meal",tags:["Balanced","Cute","Portable"],desc:"A single-portion packed meal in a box containing rice, protein and vegetables in balanced portions. A cornerstone of Japanese food culture since the 5th century, now a global phenomenon.",detail:"The word bento appears in Japanese writing from the 1590s. Station bento (ekiben) sold at Japanese train stations are prized — some sell for $50+ and feature regional specialities. Kyaraben (character bento) are elaborate lunches shaped into anime characters made for children. Japan's school children have strict rules about bento contents to ensure nutritional balance. The market for bento boxes and accessories is worth $2 billion annually in Japan."},
  {emoji:"🫔",name:"Shawarma",origin:"Levant (Ottoman Empire) 🇸🇦",region:"Asia",cat:"Street Food",tags:["Rotisserie","Spiced","Wrap"],desc:"Spiced meat (chicken, lamb, beef or mixed) stacked and slow-roasted on a vertical rotisserie, shaved off and served in pita with garlic sauce, tahini, pickles and vegetables.",detail:"Shawarma originated as the Turkish döner kebab in 19th century Bursa. It spread throughout the Ottoman Empire and transformed into regional variants: shawarma (Arab countries), doner kebab (Turkey/Germany), gyros (Greece) and al pastor (Mexico via Lebanese immigrants). Germany has 16,000 döner kebab shops — more than Berlin has bratwurst vendors. Shawarma was made famous globally by The Avengers (2012) when Tony Stark suggests getting shawarma after the Battle of New York."},
  {emoji:"🎂",name:"Croissant",origin:"Austria/France 🇫🇷",region:"Europe",cat:"Pastry",tags:["Laminated Dough","Butter","Breakfast"],desc:"A buttery, flaky viennoiserie pastry made from laminated dough with 81 layers of butter folded in. Despite being the symbol of French cuisine, the croissant was invented in Vienna and brought to Paris in the 1830s.",detail:"The croissant was inspired by the Austrian kipferl, a crescent-shaped roll. Its crescent shape may commemorate Austria's victory over the Ottoman Empire at the Battle of Vienna (1683). August Zang opened the first Viennese bakery in Paris in 1838. French bakers developed the laminated (layered) butter technique that creates the modern flaky croissant. A proper croissant takes 3 days to make. France consumes 6 billion croissants annually."},
  {emoji:"🍚",name:"Biryani",origin:"Persia/India 🇮🇳",region:"Asia",cat:"Rice",tags:["Layered","Saffron","Aromatic"],desc:"A fragrant layered rice dish cooked with spices, meat (chicken, lamb, beef, prawn) or vegetables. The rice and meat are slow-cooked together (dum method) in a sealed pot, creating distinct flavour layers.",detail:"Biryani was brought to India by the Mughal Empire (16th century) from Persia. The word comes from the Persian 'beryān' meaning fried or roasted. Each region has its own style: Hyderabadi (most famous), Lucknowi, Kolkata, Sindhi, Malabar. Hyderabadi biryani uses the dum (sealed vessel) method for 2-3 hours. It is now the most ordered food on Indian delivery apps with an estimated 15 million servings daily."},
  {emoji:"🥧",name:"Peking Duck",origin:"China 🇨🇳",region:"Asia",cat:"Roasted",tags:["Imperial","Crispy Skin","Beijing"],desc:"A centuries-old imperial delicacy featuring air-dried, lacquered and roasted Peking duck with impossibly crispy skin, served with thin pancakes, spring onion, cucumber and hoisin sauce. One of China's national dishes.",detail:"Peking duck has been a Chinese imperial dish since the Yuan Dynasty (1271 AD). Preparation begins 24-48 hours before serving — the duck is inflated with air to separate skin from fat, then coated in maltose syrup and dried. The roasting takes 60-90 minutes in a hung oven at 270°C. At Quanjude restaurant in Beijing (founded 1864), over 3 million ducks have been served. The skin should crackle but not shatter when pressed."},
  {emoji:"🍝",name:"Carbonara",origin:"Italy 🇮🇹",region:"Europe",cat:"Pasta",tags:["Egg","Guanciale","Roman"],desc:"Roman pasta made with guanciale (cured pork cheek), egg yolks, Pecorino Romano cheese and black pepper. The egg yolks create a rich, creamy sauce without cream — which authentic carbonara never contains.",detail:"Carbonara's origin is debated: it may derive from ancient Roman pasta traditions, or from American soldiers during WWII introducing powdered eggs and bacon to Italian cooks. The first written recipe appears in 1952. The dish sparked major international controversy when a food magazine published a recipe with cream — Italian chefs and the Italian government consider cream in carbonara a culinary crime. A petition against cream carbonara received 350,000 signatures."},
  {emoji:"🥘",name:"Gumbo",origin:"Louisiana, USA 🇺🇸",region:"Americas",cat:"Stew",tags:["Cajun","Okra","Roux"],desc:"Louisiana's iconic stew combining West African, French, Spanish and Native American culinary traditions. Made with a dark roux, the 'holy trinity' (onion, celery, bell pepper), okra or filé powder, and seafood, chicken or sausage.",detail:"Gumbo's name comes from the Bantu word for okra. The dish emerged in 18th century Louisiana as enslaved Africans combined okra (their cultural ingredient) with French roux technique and Choctaw filé (sassafras) powder. The debate between okra gumbo and filé gumbo is a serious regional distinction. The 'Gumbo Belt' spans southern Louisiana. On Mardi Gras in Louisiana, giant community gumbo pots feed entire towns."},
];
let foodsFilter = 'All';
function renderFoods(){
  const filtersEl = document.getElementById('foodsFilters');
  if(filtersEl&&!filtersEl.children.length){
    ['All','Asia','Europe','Americas','Africa'].forEach(cat=>{
      const btn = document.createElement('button');
      btn.className = 'filter-chip' + (cat==='All'?' active-chip':'');
      btn.textContent = cat;
      btn.onclick = ()=>{ foodsFilter=cat; document.querySelectorAll('#foodsFilters .filter-chip').forEach(b=>b.classList.remove('active-chip')); btn.classList.add('active-chip'); buildFoods(); };
      filtersEl.appendChild(btn);
    });
  }
  buildFoods();
}
function buildFoods(){
  const grid = document.getElementById('foodsGrid');
  if(!grid) return;
  const filtered = foodsFilter==='All' ? foodsData : foodsData.filter(f=>f.region===foodsFilter);
grid.innerHTML = filtered.map((f,i)=>`
<div class="food-card" onclick="openFoodDetail(${foodsData.indexOf(f)})">
<div class="food-emoji">${f.emoji}</div>
<div class="food-body">
<div class="food-name">${f.name}</div>
<div class="food-origin">📍 ${f.origin}</div>
<div class="food-desc">${f.desc}</div>
<div class="food-tags">${f.tags.map(t=>`<span class="food-tag">${t}</span>`).join('')}</div>
<div class="card-tap-hint">Tap for full story</div>
</div>
    </div>`).join('');
}
function openFoodDetail(idx){
  const f = foodsData[idx];
  openExpModal(f.emoji, f.name, f.origin,
`<div class="exp-modal-meta">
<span class="exp-meta-pill">📍 ${f.origin}</span>
<span class="exp-meta-pill">🌏 ${f.region}</span>
<span class="exp-meta-pill">🍽️ ${f.cat}</span>
</div>
<div class="exp-modal-meta">${f.tags.map(t=>`<span class="food-tag">${t}</span>`).join('')}</div>
<div class="exp-modal-desc">${f.desc}</div>
    <div class="exp-modal-fact"><strong>📖 History & Story</strong>${f.detail}</div>`
  );
}
// ===== FONT PICKER =====
let currentFontSize = parseInt(localStorage.getItem('mma_fontsize') || '16');
let currentFontKey = localStorage.getItem('mma_font') || 'poppins';
let currentFontLabel = localStorage.getItem('mma_fontlabel') || 'Poppins';
function initFonts(){
  applyFont(currentFontKey, currentFontLabel, false);
  applyFontSize(currentFontSize, false);
}
function toggleFontPicker(){
  document.getElementById('fontPickerMenu').classList.toggle('open');
}
function setFont(key, label){
  currentFontKey = key;
  currentFontLabel = label;
  localStorage.setItem('mma_font', key);
  localStorage.setItem('mma_fontlabel', label);
  applyFont(key, label, true);
  document.getElementById('fontPickerMenu').classList.remove('open');
}
function applyFont(key, label, animate){
// Remove all font classes
  ['poppins','roboto','inter','nunito','dmsans','grotesk','montserrat','raleway','oswald','playfair','merriweather','lora','ptserif','crimson','sourceserif','times','georgia','garamond','trebuchet','verdana'].forEach(f=>{
    document.documentElement.classList.remove('font-'+f);
  });
  document.documentElement.classList.add('font-'+key);
// Update button label
  const btn = document.getElementById('fontPickerBtn');
// button stays as Choose Font
// Update active state
  document.querySelectorAll('.font-opt').forEach(b=>{
    b.classList.toggle('active-font', b.id === 'fo-'+key);
  });
// Animate flash on change
  if(animate){
    document.body.style.transition = 'font-family .3s';
    setTimeout(()=>{ document.body.style.transition = ''; }, 400);
  }
}
function changeFontSize(delta){
  currentFontSize = Math.max(12, Math.min(22, currentFontSize + delta));
  applyFontSize(currentFontSize, true);
}
function applyFontSize(size, save){
  currentFontSize = size;
  document.documentElement.style.fontSize = size + 'px';
  const display = document.getElementById('fontSizeDisplay');
  if(display) display.textContent = size + 'px';
  const settingsSel = document.getElementById('fontSizeSetting');
  if(settingsSel) settingsSel.value = size;
  if(save) localStorage.setItem('mma_fontsize', size);
}
// Close font picker on outside click
document.addEventListener('click', e=>{
  if(!e.target.closest('.font-picker-wrap')){
    const m = document.getElementById('fontPickerMenu');
    if(m) m.classList.remove('open');
  }
});
initFonts();
// ════════════════════════════════════════════════════════════════
// WORLD POLITICS DATA
// ════════════════════════════════════════════════════════════════
const politicsData = {
  systems: [
    {icon:"👑",title:"Constitutional Monarchy",sub:"System of Government",desc:"A king or queen serves as head of state within limits set by a constitution. Real power lies with an elected parliament and prime minister. The monarch performs ceremonial duties and represents national identity.",detail:"Constitutional monarchies include UK, Sweden, Japan, Spain, Netherlands, Belgium, Norway, Denmark, Thailand and Australia (with British monarch). The UK's constitutional monarchy dates to the Magna Carta (1215) and the Glorious Revolution (1688). Japan's Emperor is purely ceremonial under the 1947 constitution. Sweden's monarch lost all political functions in 1974.",tags:["45 countries","Elected Parliament","Ceremonial Head"]},
    {icon:"🗳️",title:"Presidential Republic",sub:"System of Government",desc:"An elected president serves as both head of state and head of government, independent of the legislature. The president has significant executive power and cannot be easily removed by parliament.",detail:"The USA (1789) pioneered the modern presidential system. The president is elected directly by citizens for a fixed term and cannot dissolve parliament. In contrast to parliamentary systems, there is clear separation of powers. Brazil, Mexico, Nigeria, Indonesia, and most of South America use this system. Some argue it is prone to gridlock; others cite its stability.",tags:["Most common globally","Fixed term","Strong executive"]},
    {icon:"🏛️",title:"Parliamentary Republic",sub:"System of Government",desc:"An elected parliament is the supreme governing body. The prime minister is chosen by parliament and accountable to it. The president is usually ceremonial. Government can be dissolved if it loses parliament's confidence.",detail:"India, Germany, Italy, Israel, Canada, Australia and most European democracies use this system. The UK's Westminster model is the most influential. A government falls when it loses a vote of no confidence — this can lead to political instability (Italy has had 70 governments since 1945) but also forces consensus-building. Germany's 'constructive vote of no confidence' requires parliament to simultaneously elect a new chancellor.",tags:["Most European democracies","PM accountable to parliament","Flexible terms"]},
    {icon:"🔴",title:"Communist/Single-Party State",sub:"System of Government",desc:"One party controls the state and permits no political opposition. The state owns major industries. Marxist-Leninist ideology claims to represent the working class until a classless society is achieved.",detail:"China, Cuba, Vietnam, Laos and North Korea are the remaining communist states. The USSR (1917-1991) was the defining communist state. China's Communist Party has 97 million members but rules 1.4 billion people with no elections. Cuba's Castro ruled for 49 years. North Korea's Kim dynasty has ruled since 1948. Economic systems vary widely — China has embraced market capitalism while maintaining political authoritarianism.",tags:["5 countries","No political opposition","State ownership"]},
    {icon:"👨‍⚖️",title:"Theocracy",sub:"System of Government",desc:"Government based on religious law. Religious leaders hold political authority, and the legal system derives from religious texts. The state and religion are not separated.",detail:"Iran is the most prominent theocracy — the Supreme Leader (currently Ali Khamenei) is a religious cleric who outranks the elected president. Saudi Arabia applies Sharia law. The Vatican is an absolute theocracy under the Pope. Afghanistan under the Taliban (2021-present) returned to a theocratic system after the US withdrawal. Ancient Egypt, medieval Europe and the Papal States were historical theocracies.",tags:["Iran · Vatican · Saudi Arabia","Religious law","Clergy in power"]},
    {icon:"⚔️",title:"Military Junta / Authoritarian",sub:"System of Government",desc:"The military or a small group of leaders controls the government, suppressing opposition and civil liberties. May follow a coup overthrowing a civilian government. Lacks democratic legitimacy.",detail:"Military coups have occurred in 67% of African nations since independence. Recent juntas include Myanmar (2021 coup against Aung San Suu Kyi's government), Sudan (2021), Mali (2021), Guinea (2021), Burkina Faso (2022), Niger (2023) and Gabon (2023) — a wave of coups in the Sahel region. Russia and Belarus operate as soft authoritarian states with sham elections. China operates a party-led authoritarian system with extensive surveillance.",tags:["Multiple African states","Post-coup","No free elections"]},
    {icon:"🏛️",title:"Federal Republic",sub:"System of Government",desc:"Power is divided between a national (federal) government and regional (state/province) governments, each with defined areas of authority. Citizens have two levels of government.",detail:"The USA (1789) invented the modern federal system. Germany's Bundesländer, India's states, Brazil's states, Australia's states, Canada's provinces all have significant devolved powers. Switzerland is arguably the world's most federal state — major decisions go to national referendums. Federal systems balance unity with diversity and are common in large or ethnically diverse nations.",tags:["USA · India · Germany · Brazil","Divided sovereignty","State rights"]},
    {icon:"🌐",title:"Direct Democracy",sub:"System of Government",desc:"Citizens vote directly on laws and policies through referendums and initiatives, rather than relying solely on elected representatives. Supplements or replaces representative democracy.",detail:"Switzerland holds 4-6 national referendums per year — citizens voted on everything from minimum wage to fighter jets. Ancient Athens (508 BC) pioneered direct democracy for free male citizens. California holds statewide initiatives and propositions. The EU Brexit referendum (2016) was a UK direct democracy exercise. Critics argue voters lack expertise; supporters say it gives citizens real power.",tags:["Switzerland · Liechtenstein","Referendums","Citizen power"]},
  ],
  leaders: [
    {flag:"🇺🇸",name:"Joe Biden",role:"President",country:"United States",party:"Democratic Party",since:"2021",ideology:"Liberal / Centre-Left",detail:"46th President of the USA. Former Senator and Vice President under Obama (2009-2017). At 82, the oldest sitting US president in history. Oversaw US withdrawal from Afghanistan, passage of major infrastructure and climate bills (IRA), and led Western response to Russia's invasion of Ukraine. Chose not to seek re-election in 2024."},
    {flag:"🇨🇳",name:"Xi Jinping",role:"President & General Secretary",country:"China",party:"Chinese Communist Party",since:"2012",ideology:"Chinese Nationalism / Marxism-Leninism",detail:"The most powerful Chinese leader since Mao Zedong. Ended presidential term limits in 2018, enabling lifetime rule. Launched the Belt and Road Initiative ($1 trillion infrastructure investment in 140+ countries), cracked down on Hong Kong democracy (2020 National Security Law), and oversaw China's economic rise to the world's second largest economy."},
    {flag:"🇷🇺",name:"Vladimir Putin",role:"President",country:"Russia",party:"United Russia",since:"2000",ideology:"Russian Nationalism / Authoritarianism",detail:"Russia's dominant leader for 25 years (interrupted by Medvedev's presidency 2008-2012). Launched the invasion of Ukraine in February 2022 — Europe's largest war since WWII. Oversaw annexation of Crimea (2014) and Donbas (2022). Extended presidential terms through constitutional changes; eligible to rule until 2036. Under him, Russia's political opposition has been jailed, poisoned or exiled."},
    {flag:"🇮🇳",name:"Narendra Modi",role:"Prime Minister",country:"India",party:"BJP (Bharatiya Janata Party)",since:"2014",ideology:"Hindu Nationalism / Economic Liberalism",detail:"World's most voted-for leader — won 2014, 2019 and 2024 elections in the world's largest democracy. Former Chief Minister of Gujarat. Promoted 'Make in India' and digital payments revolution. Controversial for the Citizenship Amendment Act (2019), Kashmir revocation of special status, and handling of religious minorities. India became world's 5th largest economy under his tenure."},
    {flag:"🇩🇪",name:"Olaf Scholz",role:"Chancellor",country:"Germany",party:"SPD (Social Democrats)",since:"2021",ideology:"Social Democracy",detail:"Succeeded Angela Merkel who led Germany for 16 years. Led Germany's dramatic foreign policy shift after Russia's invasion of Ukraine — reversing decades of pacifism by pledging €100 billion in defence spending and sending weapons to Ukraine. Navigated Germany's energy crisis after cutting Russian gas imports. Led a 3-party coalition government (traffic light coalition)."},
    {flag:"🇫🇷",name:"Emmanuel Macron",role:"President",country:"France",party:"Renaissance (En Marche!)",since:"2017",ideology:"Liberal / Pro-European",detail:"Elected at 39 as France's youngest president. Founded his own political movement (En Marche!) outside the traditional left-right divide. Re-elected in 2022 against Marine Le Pen. Pushed contentious pension reform raising retirement age from 62 to 64, triggering mass protests. Key EU leader, strong pro-Ukraine stance, and advocate for EU strategic autonomy."},
    {flag:"🇬🇧",name:"Rishi Sunak",role:"Prime Minister",country:"United Kingdom",party:"Conservative Party",since:"2022",ideology:"Conservative / Free Market",detail:"UK's first British Asian prime minister and youngest in modern history (age 42). Previously Chancellor of the Exchequer. Took over after Liz Truss's 45-day tenure (shortest ever). Britain's 5th PM in 6 years. Managed post-Brexit trade deals, the ongoing cost-of-living crisis, and led UK support for Ukraine. Conservative Party suffered a historic election defeat in July 2024."},
    {flag:"🇧🇷",name:"Luiz Inácio Lula da Silva",role:"President",country:"Brazil",party:"Workers' Party (PT)",since:"2023",ideology:"Left / Social Democracy",detail:"'Lula' previously served as president 2003-2010, overseeing Brazil's economic golden age and lifting 30 million from poverty. Defeated Jair Bolsonaro by 1.8% in 2022's most divisive election. Imprisoned 2018-2019 for corruption (convictions later annulled). Pledged to protect the Amazon from deforestation, which had increased 60% under Bolsonaro."},
    {flag:"🇯🇵",name:"Fumio Kishida",role:"Prime Minister",country:"Japan",party:"Liberal Democratic Party",since:"2021",ideology:"Conservative / Liberal",detail:"Led Japan's response to the assassination of former PM Shinzo Abe (July 2022) — the most shocking political event in modern Japan. Increased Japan's defence budget to 2% of GDP (doubling it) — the most significant military shift since WWII. Japan under Kishida hosted G7 in Hiroshima (2023), symbolically emphasising nuclear disarmament."},
    {flag:"🇮🇹",name:"Giorgia Meloni",role:"Prime Minister",country:"Italy",party:"Brothers of Italy (FdI)",since:"2022",ideology:"National Conservatism / Right-wing",detail:"Italy's first female prime minister and leader of its most right-wing government since WWII. Her party Brothers of Italy has roots in post-fascist politics. Won election after years of political instability. Took a surprisingly strong pro-Ukraine stance despite previous admiration for Putin. Focused on immigration policy and reducing irregular migration across the Mediterranean."},
    {flag:"🇺🇦",name:"Volodymyr Zelensky",role:"President",country:"Ukraine",party:"Servant of the People",since:"2019",ideology:"Liberal / National",detail:"Former comedian and actor who played the president in a TV show — then became the real president. His refusal to flee Kyiv after Russia's 2022 invasion ('I need ammunition, not a ride') made him a global symbol of resistance. Won multiple international awards including the Charlemagne Prize. Led Ukraine's military resistance and diplomatic campaign for Western support. Banned from 'Time' magazine's 2022 Person of the Year — he won."},
    {flag:"🇿🇦",name:"Cyril Ramaphosa",role:"President",country:"South Africa",party:"ANC (African National Congress)",since:"2018",ideology:"Social Democracy / African Nationalism",detail:"Former anti-apartheid activist and union leader who negotiated the end of apartheid alongside Nelson Mandela. Became one of South Africa's wealthiest businessmen before returning to politics. Succeeded scandal-plagued Jacob Zuma. Oversaw South Africa's role in BRICS expansion (2023) and Africa's push for an independent diplomatic position on Ukraine."},
  ],
  elections: [
    {icon:"🇮🇳",title:"India General Election 2024",date:"April–June 2024",desc:"The world's largest democratic exercise — 970 million eligible voters across 543 parliamentary constituencies over 7 phases. Modi's BJP-led NDA coalition won a third term but with a reduced majority, forcing greater reliance on coalition partners.",detail:"The 2024 election used 5.5 million polling stations and 15 million election workers. Electronic Voting Machines (EVMs) replaced paper ballots entirely. The opposition INDIA alliance performed better than expected. The BJP won 240 seats (down from 303) — below the 272 majority threshold. Voter turnout was 65.8%, with 642 million votes cast — the most in any election in world history."},
    {icon:"🇺🇸",title:"US Presidential Election 2024",date:"November 5, 2024",desc:"Donald Trump won the presidency for a second non-consecutive term, defeating Vice President Kamala Harris who replaced Biden after he withdrew from the race. Republicans also won the Senate and House.",detail:"Trump became the first person in 132 years to win a non-consecutive presidential term (like Grover Cleveland). Harris made history as the first woman, first Black American, and first South Asian American to be a major party's presidential nominee. Key issues: inflation, immigration, abortion rights. Trump won 312 electoral votes to Harris's 226. The election was preceded by an assassination attempt on Trump in July 2024."},
    {icon:"🇬🇧",title:"UK General Election 2024",date:"July 4, 2024",desc:"Labour Party won a historic landslide under Keir Starmer, ending 14 years of Conservative government. Labour won 412 seats — the largest majority since Tony Blair's 1997 landslide. Conservatives won just 121 seats, their worst result since 1906.",detail:"Rishi Sunak called a surprise early election in May 2024. The Conservatives faced public anger over inflation, cost-of-living crisis, and a series of political scandals. Nigel Farage's Reform UK won 5 seats but took 14% of votes, splitting the right-wing vote. SNP collapsed from 48 to 9 seats in Scotland. Voter turnout was 59.7% — the lowest since 2001."},
    {icon:"🇷🇺",title:"Russia Presidential Election 2024",date:"March 15–17, 2024",desc:"Vladimir Putin won with 87.3% of the vote — his highest margin ever. The election was widely condemned as neither free nor fair by Western governments and international observers. Putin will rule until at least 2030.",detail:"All credible opposition candidates were barred from running. Boris Nadezhdin, an anti-war candidate, was excluded after claiming to have gathered enough signatures. Polling stations were attacked by Ukrainian drones during the election. Midnight protests by Russians queuing at polling stations on the anniversary of Alexei Navalny's death (16 March) were a rare act of public dissent."},
    {icon:"🇹🇼",title:"Taiwan Presidential Election 2024",date:"January 13, 2024",desc:"William Lai (Lai Ching-te) of the ruling DPP won with 40% of the vote, making him Taiwan's next president. China condemned the result and held military exercises around Taiwan shortly after.",detail:"Taiwan holds fully democratic elections under Chinese military threat. Beijing considers Taiwan a renegade province and has threatened military reunification. The election outcome — a DPP win — was viewed by China as a step toward formal independence. The USA, while officially not recognising Taiwan, sent an unofficial delegation to the inauguration. The election raised the stakes in the most volatile geopolitical flashpoint in Asia."},
    {icon:"🇿🇦",title:"South Africa General Election 2024",date:"May 29, 2024",desc:"ANC lost its parliamentary majority for the first time since the end of apartheid in 1994, winning only 40% of the vote. South Africa entered a 'Government of National Unity' coalition for the first time in 30 years.",detail:"The ANC's decline reflected voter anger over high unemployment (32%), persistent power cuts (load shedding up to 10 hours daily), and corruption. The Democratic Alliance (DA) won 21.8%. The new MK party (loyal to ex-president Zuma) won 14.6%. The GNU brought ANC and DA together in a historically unprecedented coalition. Ramaphosa was re-elected president by the new parliament."},
  ],
  conflicts: [
    {name:"Russia–Ukraine War",location:"Ukraine",started:"February 24, 2022",status:"🔴 Ongoing",desc:"The largest conventional war in Europe since WWII. Russia launched a full-scale invasion of Ukraine, initially aiming to capture Kyiv within days. Over 2 years later, the war grinds on with massive casualties, cities destroyed, and global repercussions for food and energy security.",detail:"Russia's invasion has caused 6.5+ million refugees (largest displacement in Europe since WWII), 8+ million internally displaced, and hundreds of thousands of military casualties on both sides. The war has restructured global alliances: Sweden and Finland joined NATO, Germany doubled defence spending, and Europe reduced Russian gas imports from 40% to near zero. Russia controls roughly 20% of Ukrainian territory. UN Security Council has been paralysed by Russia's veto power."},
    {name:"Israel–Hamas War (Gaza)",location:"Gaza Strip / Israel",started:"October 7, 2023",status:"🔴 Ongoing",desc:"Hamas launched an unprecedented terrorist attack on southern Israel killing 1,200 civilians and taking 250 hostages. Israel declared war and launched a ground invasion of Gaza, causing massive civilian casualties and a severe humanitarian crisis.",detail:"The October 7 attack was Israel's deadliest day since its founding — the largest massacre of Jews since the Holocaust. Israel's military response killed 35,000+ Palestinians (UN estimates) and displaced 85% of Gaza's 2.3 million population. The UN called it a humanitarian catastrophe. The International Court of Justice (ICJ) opened a genocide case against Israel. The war sparked global protests, college campus movements, and a rupture in Western public opinion. Hezbollah, Houthis and Iran became involved."},
    {name:"Sudan Civil War",location:"Sudan",started:"April 15, 2023",status:"🔴 Ongoing",desc:"Armed conflict between the Sudanese Armed Forces (SAF) and the Rapid Support Forces (RSF) paramilitary group that grew out of the Janjaweed militia responsible for the Darfur genocide. The world's largest humanitarian crisis.",detail:"Fighting erupted when the RSF and SAF fell out during a political transition after the 2019 popular revolution that ousted Omar al-Bashir. By 2024, 8 million people were internally displaced (the world's largest internal displacement crisis), 25 million faced acute food insecurity, and 1.7 million fled to neighbouring countries. Khartoum's infrastructure was largely destroyed. The conflict receives little global media attention despite its scale."},
    {name:"Myanmar Civil War",location:"Myanmar (Burma)",started:"February 1, 2021",status:"🔴 Ongoing",desc:"The military junta (Tatmadaw) overthrew the democratically elected government of Aung San Suu Kyi, triggering nationwide resistance. A People's Defence Force (PDF) formed and multiple ethnic armed organisations joined the resistance.",detail:"Operation 1027 launched in October 2023 saw the resistance capture major military bases, changing the war's trajectory. By 2024, the military had lost control of over 50% of Myanmar's territory — remarkable for what was supposed to be a professional army. 2 million people were displaced. The junta used airstrikes on civilian villages and hospitals. ASEAN's diplomatic efforts largely failed. China, having influence over some ethnic armed groups, emerged as a key power broker."},
    {name:"Sahel Coups Wave",location:"Mali, Niger, Burkina Faso, Guinea",started:"2020",status:"🟡 Evolving",desc:"A wave of military coups swept across the Sahel region: Mali (2020, 2021), Guinea (2021), Burkina Faso (2022), Niger (2023), and Gabon (2023). The juntas expelled French forces and turned toward Russia's Wagner Group for security.",detail:"France's Operation Barkhane anti-jihadist mission in the Sahel collapsed as coup governments expelled French and other Western forces. The juntas invited Russia's Wagner Group (now Africa Corps after Prigozhin's death). Anti-French sentiment is strong across the region, partly due to perceived neo-colonial relationships. The G5 Sahel security bloc collapsed. ECOWAS threatened military intervention in Niger but backed down. Jihadist violence by al-Qaeda and ISIS affiliates continues to escalate."},
    {name:"Taiwan Strait Tensions",location:"Taiwan / China",started:"Ongoing (escalated 2022)",status:"🟡 High Tension",desc:"China's military exercises around Taiwan have intensified since Speaker Pelosi's visit in August 2022 — the most significant Chinese military exercises since 1996. Taiwan's January 2024 election of a DPP president escalated tensions further.",detail:"China has flown record numbers of warplanes into Taiwan's Air Defence Identification Zone (ADIZ). The PLA Navy has conducted encirclement exercises simulating a blockade. Taiwan produces 90% of the world's most advanced semiconductors (TSMC) — a Taiwan conflict would devastate the global economy. The USA maintains 'strategic ambiguity' — not formally committing to defend Taiwan but selling it weapons. A Chinese invasion would likely trigger a US response and global war."},
    {name:"Yemen Civil War",location:"Yemen",started:"2015",status:"🟡 Fragile Ceasefire",desc:"A multi-sided civil war involving the Houthi movement (backed by Iran), the Saudi-led coalition, southern separatists, and remnants of the government. The world's worst humanitarian crisis for years, now partly overshadowed by Gaza.",detail:"The Houthis control Sanaa and most of northern Yemen after years of Saudi airstrikes and blockade. 150,000 died in fighting; 400,000 in humanitarian consequences. A UN-brokered truce has largely held since April 2022. The Houthis escalated in late 2023 by attacking ships in the Red Sea in solidarity with Gaza, disrupting 15% of global trade. The USA and UK launched airstrikes on Houthi positions in Yemen."},
    {name:"South China Sea Disputes",location:"South China Sea",started:"Ongoing",status:"🟡 Territorial Dispute",desc:"China claims 90% of the South China Sea through its 'nine-dash line', overlapping with Vietnam, Philippines, Malaysia, Brunei and Taiwan's exclusive economic zones. $3.4 trillion of trade passes through annually.",detail:"China has built artificial islands with military installations on disputed reefs. The Philippines under Marcos Jr. has taken a more confrontational stance — confrontations at Second Thomas Shoal involve Chinese water cannons and Filipino supply boats. In 2016, an international tribunal ruled against China's nine-dash line claim — China rejected the ruling. The USA conducts 'Freedom of Navigation' operations, sailing warships through disputed waters. The dispute involves some of the world's richest fishing grounds and potential oil reserves."},
  ],
};
const politicsCategories = {
  Systems: { icon:'🏛️', label:'Political Systems' },
  Leaders: { icon:'👤', label:'World Leaders' },
  Elections: { icon:'🗳️', label:'Recent Elections' },
  Conflicts: { icon:'⚔️', label:'Conflicts & Tensions' },
};
let politicsCat = 'Systems';
function renderPolitics(){
  const filtersEl = document.getElementById('politicsFilters');
  if(filtersEl && !filtersEl.children.length){
    Object.entries(politicsCategories).forEach(([key,val])=>{
      const btn = document.createElement('button');
      btn.className = 'filter-chip' + (key==='Systems'?' active-chip':'');
      btn.textContent = val.icon + ' ' + val.label;
      btn.onclick = ()=>{
        politicsCat = key;
        document.querySelectorAll('#politicsFilters .filter-chip').forEach(b=>b.classList.remove('active-chip'));
        btn.classList.add('active-chip');
        buildPolitics();
      };
      filtersEl.appendChild(btn);
    });
  }
  buildPolitics();
}
function buildPolitics(){
  const el = document.getElementById('politicsContent');
  if(!el) return;
  if(politicsCat === 'Systems'){
    el.innerHTML = `<div class="pol-two-col">${politicsData.systems.map((s,i)=>`
      <div class="pol-card" onclick="openPolDetail('systems',${i})">
        <div class="pol-icon">${s.icon}</div>
        <div class="pol-title">${s.title}</div>
        <div class="pol-sub">${s.sub}</div>
        <div class="pol-desc">${s.desc}</div>
        <div class="pol-tags">${s.tags.map(t=>`<span class="pol-tag">${t}</span>`).join('')}</div>
        <div class="card-tap-hint">Tap to learn more</div>
      </div>`).join('')}</div>`;
  }
  else if(politicsCat === 'Leaders'){
el.innerHTML = `<div style="margin-bottom:.8rem;font-size:.78rem;color:var(--text2)">ℹ️ Leaders as of early 2024 · Tap any row for full profile</div>
      ${politicsData.leaders.map((l,i)=>`
      <div class="leader-card" onclick="openPolDetail('leaders',${i})">
        <div class="leader-flag">${l.flag}</div>
        <div class="leader-info">
          <div class="leader-name">${l.name}</div>
          <div class="leader-role">${l.role} · ${l.country}</div>
          <div class="leader-country">${l.party} · In office since ${l.since}</div>
        </div>
        <div style="font-size:.7rem;color:var(--text2);font-family:var(--font-mono);background:var(--surface2);border:1px solid var(--border);border-radius:8px;padding:.2rem .5rem;white-space:nowrap">${l.ideology}</div>
      </div>`).join('')}`;
  }
  else if(politicsCat === 'Elections'){
    el.innerHTML = `<div class="pol-two-col">${politicsData.elections.map((e,i)=>`
      <div class="pol-card" onclick="openPolDetail('elections',${i})">
        <div class="pol-icon">${e.icon}</div>
        <div class="pol-title">${e.title}</div>
        <div class="pol-sub">🗓️ ${e.date}</div>
        <div class="pol-desc">${e.desc}</div>
        <div class="card-tap-hint">Tap for full analysis</div>
      </div>`).join('')}</div>`;
  }
  else if(politicsCat === 'Conflicts'){
el.innerHTML = politicsData.conflicts.map((c,i)=>`
<div class="conflict-card" onclick="openPolDetail('conflicts',${i})">
<div style="display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin-bottom:.25rem">
<div class="conflict-name">${c.name}</div>
<span style="font-size:.72rem;font-weight:700;white-space:nowrap">${c.status}</span>
</div>
<div class="conflict-loc">📍 ${c.location} · Started: ${c.started}</div>
<div class="conflict-desc">${c.desc}</div>
<div class="card-tap-hint">Tap for in-depth analysis</div>
      </div>`).join('');
  }
}
function openPolDetail(cat, idx){
  const item = politicsData[cat][idx];
  let icon='🏛️', title='', sub='', body='';
  if(cat==='systems'){
    icon=item.icon; title=item.title; sub=item.sub;
body=`<div class="exp-modal-meta">${item.tags.map(t=>`<span class="exp-meta-pill">${t}</span>`).join('')}</div>
<div class="exp-modal-desc">${item.desc}</div>
    <div class="exp-modal-fact"><strong>🔍 Deep Dive</strong>${item.detail}</div>`;
  }
  else if(cat==='leaders'){
    icon=item.flag; title=item.name; sub=item.role+' of '+item.country;
body=`<div class="exp-modal-meta">
<span class="exp-meta-pill">🏛️ ${item.party}</span>
<span class="exp-meta-pill">📅 Since ${item.since}</span>
<span class="exp-meta-pill">🎯 ${item.ideology}</span>
</div>
    <div class="exp-modal-fact"><strong>👤 Political Profile</strong>${item.detail}</div>`;
  }
  else if(cat==='elections'){
    icon=item.icon; title=item.title; sub='🗓️ '+item.date;
body=`<div class="exp-modal-desc">${item.desc}</div>
    <div class="exp-modal-fact"><strong>📊 Full Analysis</strong>${item.detail}</div>`;
  }
  else if(cat==='conflicts'){
    icon='⚔️'; title=item.name; sub=item.location+' · '+item.status;
body=`<div class="exp-modal-meta">
<span class="exp-meta-pill">📍 ${item.location}</span>
<span class="exp-meta-pill">📅 Started ${item.started}</span>
<span class="exp-meta-pill">${item.status}</span>
</div>
<div class="exp-modal-desc">${item.desc}</div>
    <div class="exp-modal-fact"><strong>🔍 In-Depth Analysis</strong>${item.detail}</div>`;
  }
  openExpModal(icon, title, sub, body);
}
// ════════════ INTERACTIVE WORLD MAP ════════════
const mapRegions = {
  'Africa':   {color:'#10b981',countries:['Algeria','Angola','Benin','Botswana','Burkina Faso','Burundi','Cameroon','Cape Verde','Central African Republic','Chad','Comoros','DR Congo','Djibouti','Egypt','Equatorial Guinea','Eritrea','Eswatini','Ethiopia','Gabon','Gambia','Ghana','Guinea','Guinea-Bissau','Kenya','Lesotho','Liberia','Libya','Madagascar','Malawi','Mali','Mauritania','Mauritius','Morocco','Mozambique','Namibia','Niger','Nigeria','Republic of Congo','Rwanda','São Tomé and Príncipe','Senegal','Seychelles','Sierra Leone','Somalia','South Africa','South Sudan','Sudan','Tanzania','Togo','Tunisia','Uganda','Zambia','Zimbabwe']},
  'Asia':     {color:'#f59e0b',countries:['Afghanistan','Armenia','Azerbaijan','Bahrain','Bangladesh','Bhutan','Brunei','Cambodia','China','Cyprus','Georgia','India','Indonesia','Iran','Iraq','Japan','Jordan','Kazakhstan','Kuwait','Kyrgyzstan','Laos','Lebanon','Malaysia','Maldives','Mongolia','Myanmar','Nepal','North Korea','Oman','Pakistan','Palestine','Philippines','Qatar','Saudi Arabia','Singapore','South Korea','Sri Lanka','Syria','Taiwan','Tajikistan','Thailand','Timor-Leste','Turkey','Turkmenistan','UAE','Uzbekistan','Vietnam','Yemen']},
  'Europe':   {color:'#3b82f6',countries:['Albania','Andorra','Austria','Belarus','Belgium','Bosnia','Bulgaria','Croatia','Czech Republic','Denmark','Estonia','Finland','France','Germany','Greece','Hungary','Iceland','Ireland','Italy','Kosovo','Latvia','Liechtenstein','Lithuania','Luxembourg','Malta','Moldova','Monaco','Montenegro','Netherlands','North Macedonia','Norway','Poland','Portugal','Romania','Russia','San Marino','Serbia','Slovakia','Slovenia','Spain','Sweden','Switzerland','Ukraine','United Kingdom','Vatican City']},
  'Americas': {color:'#8b5cf6',countries:['Antigua and Barbuda','Argentina','Bahamas','Barbados','Belize','Bolivia','Brazil','Canada','Chile','Colombia','Costa Rica','Cuba','Dominica','Dominican Republic','Ecuador','El Salvador','Grenada','Guatemala','Guyana','Haiti','Honduras','Jamaica','Mexico','Nicaragua','Panama','Paraguay','Peru','Saint Kitts and Nevis','Saint Lucia','Saint Vincent and the Grenadines','Suriname','Trinidad and Tobago','Uruguay','USA','Venezuela']},
  'Oceania':  {color:'#06b6d4',countries:['Australia','Fiji','Kiribati','Marshall Islands','Micronesia','Nauru','New Zealand','Palau','Papua New Guinea','Samoa','Solomon Islands','Tonga','Tuvalu','Vanuatu']},
};
let selectedMapRegion = 'All';
let selectedMapCountry = null;
function renderMapView(){
  const el = document.getElementById('mapviewContent');
  if(el && el.children.length > 0) return;
  if(!el) return;
// Build continent button bar + SVG world map + detail pane
  const regionBtns = ['All','Africa','Asia','Europe','Americas','Oceania'].map(r=>
    `<button class="imap-btn${r==='All'?' active-region':''}" onclick="filterMapRegion('${r}',this)">${r}</button>`
  ).join('');
el.innerHTML = `
<div class="imap-wrap">
<div class="imap-controls">
<span style="font-size:.72rem;color:var(--text2);font-family:var(--font-mono);margin-right:.3rem">Filter:</span>
${regionBtns}
<span style="margin-left:auto;font-size:.7rem;color:var(--text2)">Click a country card below to explore</span>
</div>
<div style="padding:1.2rem 1.2rem .5rem">
<div id="mapCountryGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:.6rem;max-height:340px;overflow-y:auto;padding-right:.3rem"></div>
</div>
<div id="mapDetailPane" style="display:none;padding:1.2rem;border-top:1px solid var(--border);background:var(--surface2)"></div>
    </div>`;
  buildMapGrid();
}
function buildMapGrid(){
  const grid = document.getElementById('mapCountryGrid');
  if(!grid) return;
  let list = countries;
  if(selectedMapRegion !== 'All'){
    const regionCountries = mapRegions[selectedMapRegion]?.countries || [];
    list = countries.filter(c => regionCountries.includes(c.name));
  }
  const regionColors = {Africa:'#10b981',Asia:'#f59e0b',Europe:'#3b82f6',Americas:'#8b5cf6',Oceania:'#06b6d4'};
  grid.innerHTML = list.map(c => {
    const col = regionColors[c.region] || 'var(--accent)';
    const isSelected = selectedMapCountry === c.name;
    const border = isSelected ? col : 'var(--border)';
    const bg = isSelected ? col+'15' : 'transparent';
    const safeName = c.name.replace(/'/g, "\\'");
    return '<div onclick="selectMapCountry(\'' + safeName + '\')" style="background:var(--card);border:2px solid ' + border + ';border-radius:14px;padding:.7rem .8rem;cursor:pointer;transition:all .18s;' + (isSelected ? 'background:'+col+'15;' : '') + '" onmouseover="this.style.borderColor=\'' + col + '\'" onmouseout="this.style.borderColor=\'' + border + '\'"><div style="font-size:1.5rem;margin-bottom:.2rem">' + c.flag + '</div><div style="font-size:.78rem;font-weight:800;line-height:1.2">' + c.name + '</div><div style="font-size:.62rem;color:var(--text2);margin-top:.15rem">' + c.capital + '</div></div>';
  }).join('');
}
function filterMapRegion(region, btn){
  selectedMapRegion = region;
  selectedMapCountry = null;
  document.querySelectorAll('.imap-btn').forEach(b=>b.classList.remove('active-region'));
  btn.classList.add('active-region');
  buildMapGrid();
  document.getElementById('mapDetailPane').style.display = 'none';
}
function selectMapCountry(name){
  selectedMapCountry = name;
  const c = countries.find(x=>x.name===name);
  if(!c) return;
  buildMapGrid();
  const pane = document.getElementById('mapDetailPane');
  const regionColors = {Africa:'#10b981',Asia:'#f59e0b',Europe:'#3b82f6',Americas:'#8b5cf6',Oceania:'#06b6d4'};
  const col = regionColors[c.region] || 'var(--accent)';
  pane.style.display = 'block';
pane.innerHTML = `
<div style="display:flex;align-items:center;gap:1rem;margin-bottom:.9rem;flex-wrap:wrap">
<div style="font-size:3rem">${c.flag}</div>
<div>
<div style="font-size:1.2rem;font-weight:900;margin-bottom:.2rem">${c.name}</div>
<div style="font-size:.75rem;color:${col};font-weight:700">${c.region} · ${c.continent}</div>
</div>
<button onclick="goToCountry('${c.name}')" style="margin-left:auto;background:${col};border:none;border-radius:12px;color:#fff;padding:.5rem 1.1rem;font-family:var(--font-body);font-size:.8rem;font-weight:800;cursor:pointer">Open Full Profile →</button>
</div>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:.6rem;margin-bottom:.8rem">
${[
{icon:'🏙️',label:'Capital',val:c.capital},
{icon:'👥',label:'Population',val:c.population},
{icon:'📐',label:'Area',val:c.area},
{icon:'💰',label:'GDP',val:c.gdp},
{icon:'🌡️',label:'Climate',val:c.climate},
{icon:'⏰',label:'Timezone',val:c.timezone},
      ].map(s=>`<div style="background:var(--card);border:1px solid var(--border);border-radius:10px;padding:.5rem .65rem">
        <div style="font-size:.62rem;color:var(--text2);text-transform:uppercase;letter-spacing:.06em;margin-bottom:.15rem">${s.icon} ${s.label}</div>
        <div style="font-size:.8rem;font-weight:700">${s.val}</div>
</div>`).join('')}
</div>
<div style="background:var(--card);border:1px solid ${col}33;border-left:3px solid ${col};border-radius:10px;padding:.65rem .9rem;font-size:.78rem;color:var(--text2);line-height:1.6">
💡 ${c.funfact}
    </div>`;
}
// ════════════ SEARCH ENGINE ════════════
let seQuery = '';
let seFilter = 'All';
const seFilters = ['All','Countries','Landmarks','Festivals','Foods','Organizations','Facts','Space'];
function renderSearchEngine(){
  const el = document.getElementById('searchEngineContent');
  if(el && el.children.length > 0) return;
  if(!el) return;
  const filterBtns = seFilters.map(f=>`<button class="se-filter${f==='All'?' active-se':''}" onclick="setSEFilter('${f}',this)">${f}</button>`).join('');
el.innerHTML = `
<div class="se-bar-wrap">
<span class="se-bar-icon">🔍</span>
<input class="se-bar" id="seInput" placeholder="Search anything — countries, foods, landmarks, festivals…" oninput="runSearch(this.value)" />
</div>
<div class="se-filters">${filterBtns}</div>
<div id="seCount" class="se-count"></div>
    <div id="seResults"></div>`;
}
function setSEFilter(f, btn){
  seFilter = f;
  document.querySelectorAll('.se-filter').forEach(b=>b.classList.remove('active-se'));
  btn.classList.add('active-se');
  runSearch(document.getElementById('seInput')?.value||'');
}
function runSearch(q){
  seQuery = q.trim().toLowerCase();
  const resultsEl = document.getElementById('seResults');
  const countEl = document.getElementById('seCount');
  if(!resultsEl) return;
  if(!seQuery){ resultsEl.innerHTML = `<div class="se-empty">🔍 Type something to search across the entire Mega Mind Atlas database</div>`; countEl.textContent=''; return; }
  let results = [];
  const add = (icon,title,sub,desc,tags,action)=> results.push({icon,title,sub,desc,tags,action});
  if(seFilter==='All'||seFilter==='Countries'){
    countries.filter(c=>
      c.name.toLowerCase().includes(seQuery)||c.capital.toLowerCase().includes(seQuery)||
      c.language.toLowerCase().includes(seQuery)||c.food.toLowerCase().includes(seQuery)||
      c.landmark.toLowerCase().includes(seQuery)||c.funfact.toLowerCase().includes(seQuery)||
      c.currency.toLowerCase().includes(seQuery)||c.religion.toLowerCase().includes(seQuery)
    ).slice(0,8).forEach(c=>add(c.flag,c.name,c.capital+' · '+c.region,c.funfact,[c.region,c.climate],`goToCountry('${c.name}')`));
  }
  if(seFilter==='All'||seFilter==='Landmarks'){
    landmarksData.filter(l=>l.name.toLowerCase().includes(seQuery)||l.location.toLowerCase().includes(seQuery)||l.desc.toLowerCase().includes(seQuery)).slice(0,5).forEach((l,i)=>add(l.emoji,l.name,l.location+' · '+l.era,l.desc,[l.tag,l.continent],`openLandmark(${landmarksData.indexOf(l)})`));
  }
  if(seFilter==='All'||seFilter==='Festivals'){
    cultureData.filter(f=>f.name.toLowerCase().includes(seQuery)||(f.detail||'').toLowerCase().includes(seQuery)).slice(0,4).forEach((f,fi)=>add(f.icon,f.name,f.month||'',((f.detail||'').replace(/<[^>]+>/g,'').substring(0,100)),f.tags.slice(0,2),`openFestival(${cultureData.indexOf(f)})`));
  }
  if(seFilter==='All'||seFilter==='Foods'){
    foodsData.filter(f=>f.name.toLowerCase().includes(seQuery)||f.origin.toLowerCase().includes(seQuery)||f.desc.toLowerCase().includes(seQuery)).slice(0,5).forEach(f=>add(f.emoji,f.name,f.origin,f.desc,f.tags.slice(0,2),`openFoodDetail(${foodsData.indexOf(f)})`));
  }
  if(seFilter==='All'||seFilter==='Organizations'){
    orgsData.filter(o=>o.name.toLowerCase().includes(seQuery)||o.abbr.toLowerCase().includes(seQuery)||o.desc.toLowerCase().includes(seQuery)).slice(0,4).forEach(o=>add(o.logo,o.name,'('+o.abbr+') · Founded '+o.founded,o.desc,[o.cat,o.members],`openOrgDetail(${orgsData.indexOf(o)})`));
  }
  if(seFilter==='All'||seFilter==='Facts'){
    todaysFacts.filter(f=>f.text.toLowerCase().includes(seQuery)||f.context.toLowerCase().includes(seQuery)).slice(0,4).forEach((f,i)=>add('📰',f.text.substring(0,60)+'…','World Fact',f.context,[f.num],`openFact(${todaysFacts.indexOf(f)})`));
  }
  if(seFilter==='All'||seFilter==='Space'){
    spaceData.filter(s=>s.title.toLowerCase().includes(seQuery)||s.desc.toLowerCase().includes(seQuery)||s.fact.toLowerCase().includes(seQuery)).slice(0,4).forEach((s,i)=>add(s.icon,s.title,'Space & Universe',s.desc,[],`openSpace(${spaceData.indexOf(s)})`));
  }
  countEl.textContent = results.length ? `Found ${results.length} result${results.length!==1?'s':''} for "${q}"` : '';
  if(!results.length){
    resultsEl.innerHTML = `<div class="se-empty">😔 No results found for "<strong>${q}</strong>"<br><span style="font-size:.75rem;color:var(--text2);display:block;margin-top:.4rem">Try different keywords or change the filter above</span></div>`;
    return;
  }
resultsEl.innerHTML = results.map(r=>`
<div class="se-result" onclick="${r.action}">
<div class="se-result-icon">${r.icon}</div>
<div class="se-result-body">
<div class="se-result-title">${r.title}</div>
<div class="se-result-sub">${r.sub}</div>
<div class="se-result-desc">${r.desc.substring(0,120)}${r.desc.length>120?'…':''}</div>
<div>${r.tags.map(t=>`<span class="se-tag">${t}</span>`).join('')}</div>
</div>
<div style="font-size:.9rem;color:var(--text2);flex-shrink:0">›</div>
    </div>`).join('');
}
// ════════════ ANALYTICS DASHBOARD ════════════
function renderAnalytics(){
  const el = document.getElementById('analyticsContent');
  if(el && el.children.length > 0) return;
  if(!el) return;
  const totalCountries = countries.length;
  const visited = browseHistory.length;
  const favCount = favourites.length;
  const quizCount = currentUser?.quizCount || 0;
  const visitedPct = Math.min(100, Math.round((visited/totalCountries)*100));
// Region breakdown
  const regionBreakdown = {};
  browseHistory.forEach(h=>{
    const c = countries.find(x=>x.name===h.name);
    if(c) regionBreakdown[c.region] = (regionBreakdown[c.region]||0)+1;
  });
  const regionMax = Math.max(1,...Object.values(regionBreakdown));
// Activity heatmap - last 28 days (mock based on history)
  const heatData = Array(28).fill(0).map((_,i)=>{
    const found = browseHistory.filter(h=>Math.abs(Date.now()-h.time-(i*86400000*Math.random()*2))<86400000).length;
    return Math.min(4,found+(Math.random()<.3?1:0));
  });
  const heatColors = ['var(--surface2)','rgba(59,130,246,.2)','rgba(59,130,246,.45)','rgba(59,130,246,.7)','var(--accent)'];
el.innerHTML = `
<div class="analytics-grid">
${[
{icon:'🌍',val:visited,lbl:'Countries Visited'},
{icon:'⭐',val:favCount,lbl:'Favourites Saved'},
{icon:'🧠',val:quizCount,lbl:'Quizzes Taken'},
{icon:'📊',val:visitedPct+'%',lbl:'World Coverage'},
{icon:'🔥',val:Math.max(1,Math.min(browseHistory.length,7)),lbl:'Day Streak'},
{icon:'🏆',val:Math.floor(visited*10+favCount*5+quizCount*20),lbl:'Total XP'},
].map(s=>`<div class="an-stat"><div class="an-stat-icon">${s.icon}</div><div class="an-stat-val">${s.val}</div><div class="an-stat-lbl">${s.lbl}</div></div>`).join('')}
</div>
<div class="an-section">
<div class="an-section-title">🌍 World Exploration Progress</div>
<div style="margin-bottom:.4rem;font-size:.82rem;font-weight:700">${visited} of ${totalCountries} countries visited (${visitedPct}%)</div>
<div style="background:var(--surface2);border-radius:10px;height:14px;overflow:hidden;margin-bottom:.5rem">
<div style="height:14px;border-radius:10px;background:linear-gradient(90deg,var(--accent),var(--accent4));width:${visitedPct}%;transition:width 1s ease"></div>
</div>
<div style="font-size:.72rem;color:var(--text2)">${totalCountries-visited} more countries to discover!</div>
</div>
<div class="an-section">
<div class="an-section-title">🌐 Regions Explored</div>
${Object.keys(mapRegions).map(r=>{
const count = regionBreakdown[r]||0;
const total = mapRegions[r].countries.length;
const pct = Math.round((count/total)*100);
        return `<div class="an-bar-row">
          <div class="an-bar-label">${r}</div>
          <div class="an-bar-track"><div class="an-bar-fill" style="width:${pct}%"></div></div>
          <div class="an-bar-val">${count}/${total}</div>
</div>`;
}).join('')}
</div>
<div class="an-section">
<div class="an-section-title">📅 Activity (Last 28 Days)</div>
<div class="an-heatmap">${heatData.map(v=>`<div class="an-heat-cell" style="background:${heatColors[v]}" title="${v} activities"></div>`).join('')}</div>
<div style="display:flex;gap:.5rem;align-items:center;margin-top:.6rem;font-size:.65rem;color:var(--text2)">
Less ${heatColors.map(c=>`<div style="width:12px;height:12px;border-radius:3px;background:${c}"></div>`).join('')} More
</div>
</div>
<div class="an-section">
<div class="an-section-title">🕐 Recent Activity</div>
${browseHistory.length===0 ? '<div style="color:var(--text2);font-size:.8rem">No activity yet — start exploring!</div>' :
browseHistory.slice(0,8).map(h=>{
const c=countries.find(x=>x.name===h.name);
if(!c) return '';
          return `<div class="an-activity-item">
            <div style="font-size:1.4rem">${c.flag}</div>
            <div style="flex:1">
              <div style="font-size:.83rem;font-weight:700">${c.name}</div>
              <div style="font-size:.68rem;color:var(--text2)">${c.region} · ${timeAgo(h.time)}</div>
            </div>
            <button onclick="goToCountry('${c.name}')" style="font-size:.68rem;color:var(--accent);background:none;border:none;cursor:pointer;font-weight:700">Visit →</button>
</div>`;
}).join('')}
    </div>`;
}
// ════════════ RECOMMENDATION SYSTEM ════════════
function renderRecommend(){
  const el = document.getElementById('recommendContent');
  if(el && el.children.length > 0) return;
  if(!el) return;
// Build recommendations based on browsing history and favourites
  const visitedRegions = {};
  browseHistory.forEach(h=>{
    const c=countries.find(x=>x.name===h.name);
    if(c) visitedRegions[c.region]=(visitedRegions[c.region]||0)+1;
  });
  const topRegion = Object.entries(visitedRegions).sort((a,b)=>b[1]-a[1])[0]?.[0] || 'Asia';
  const unvisited = countries.filter(c=>!browseHistory.find(h=>h.name===c.name));
  const sameRegion = unvisited.filter(c=>c.region===topRegion).slice(0,4);
  const popular = ['Japan','France','Brazil','India','Egypt','Australia'].map(n=>countries.find(c=>c.name===n)).filter(Boolean).filter(c=>!browseHistory.find(h=>h.name===c.name)).slice(0,4);
  const random = [...unvisited].sort(()=>Math.random()-.5).slice(0,4);
const makeCards = (list) => list.map(c=>`
<div class="rec-card" onclick="goToCountry('${c.name}')">
<div class="rec-icon">${c.flag}</div>
<div>
<div class="rec-title">${c.name}</div>
<div class="rec-desc">${c.capital} · ${c.region}</div>
<div class="rec-why">💡 ${c.funfact.substring(0,80)}…</div>
</div>
    </div>`).join('');
el.innerHTML = `
${browseHistory.length===0 ? `<div style="background:var(--surface2);border:1px solid var(--border);border-radius:14px;padding:1rem;margin-bottom:1.2rem;font-size:.82rem;color:var(--text2)">👋 Start exploring countries to get personalised recommendations!</div>` : ''}
<div class="rec-section">
<div class="rec-section-title">🔥 Trending — Popular Destinations</div>
<div class="rec-cards">${makeCards(popular)}</div>
</div>
    ${sameRegion.length ? `<div class="rec-section">
      <div class="rec-section-title">🌏 More from ${topRegion} — Based on Your History</div>
      <div class="rec-cards">${makeCards(sameRegion)}</div>
</div>` : ''}
<div class="rec-section">
<div class="rec-section-title">🎲 Discover Something New — Random Picks</div>
<div class="rec-cards">${makeCards(random)}</div>
</div>
<div class="rec-section">
<div class="rec-section-title">🏛️ Recommended Landmarks</div>
      <div class="rec-cards">${landmarksData.sort(()=>Math.random()-.5).slice(0,4).map(l=>`
        <div class="rec-card" onclick="openLandmark(${landmarksData.indexOf(l)})">
          <div class="rec-icon">${l.emoji}</div>
          <div>
            <div class="rec-title">${l.name}</div>
            <div class="rec-desc">${l.location}</div>
            <div class="rec-why">📍 ${l.era} · ${l.tag}</div>
          </div>
</div>`).join('')}
</div>
    </div>`;
}
// ════════════ GAMIFICATION SYSTEM ════════════
const allBadges = [
  {emoji:'🌍',name:'First Steps',desc:'Visit your first country',req:1,type:'visited'},
  {emoji:'🗺️',name:'Explorer',desc:'Visit 10 countries',req:10,type:'visited'},
  {emoji:'🌎',name:'Globetrotter',desc:'Visit 25 countries',req:25,type:'visited'},
  {emoji:'🌐',name:'World Citizen',desc:'Visit 50 countries',req:50,type:'visited'},
  {emoji:'👑',name:'Atlas Master',desc:'Visit 100 countries',req:100,type:'visited'},
  {emoji:'⭐',name:'Collector',desc:'Save 5 favourites',req:5,type:'favs'},
  {emoji:'💎',name:'Curator',desc:'Save 20 favourites',req:20,type:'favs'},
  {emoji:'🧠',name:'Quiz Novice',desc:'Complete 1 quiz',req:1,type:'quizzes'},
  {emoji:'🎓',name:'Scholar',desc:'Complete 5 quizzes',req:5,type:'quizzes'},
  {emoji:'🏆',name:'Quiz Champion',desc:'Complete 10 quizzes',req:10,type:'quizzes'},
  {emoji:'🌍',name:'Africa Expert',desc:'Visit 10 African countries',req:10,type:'africa'},
  {emoji:'🌏',name:'Asia Expert',desc:'Visit 10 Asian countries',req:10,type:'asia'},
  {emoji:'🌎',name:'Europe Expert',desc:'Visit 10 European countries',req:10,type:'europe'},
  {emoji:'🔥',name:'On Fire',desc:'7-day exploration streak',req:7,type:'streak'},
  {emoji:'🚀',name:'Space Cadet',desc:'Explore the Space section',req:1,type:'space'},
  {emoji:'📰',name:'Fact Finder',desc:'Read Today\'s Facts',req:1,type:'facts'},
];
function renderGamify(){
  const el = document.getElementById('gamifyContent');
  if(el && el.children.length > 0) return;
  if(!el) return;
  const visited = browseHistory.length;
  const favs = favourites.length;
  const quizzes = currentUser?.quizCount || 0;
  const africanVisited = browseHistory.filter(h=>{ const c=countries.find(x=>x.name===h.name); return c?.region==='Africa'; }).length;
  const asianVisited = browseHistory.filter(h=>{ const c=countries.find(x=>x.name===h.name); return c?.region==='Asia'; }).length;
  const europeanVisited = browseHistory.filter(h=>{ const c=countries.find(x=>x.name===h.name); return c?.region==='Europe'; }).length;
  const getProgress = (badge) => {
    if(badge.type==='visited') return {cur:visited,max:badge.req};
    if(badge.type==='favs') return {cur:favs,max:badge.req};
    if(badge.type==='quizzes') return {cur:quizzes,max:badge.req};
    if(badge.type==='africa') return {cur:africanVisited,max:badge.req};
    if(badge.type==='asia') return {cur:asianVisited,max:badge.req};
    if(badge.type==='europe') return {cur:europeanVisited,max:badge.req};
    if(badge.type==='streak') return {cur:Math.min(visited,7),max:7};
    return {cur:1,max:1};
  };
  const earned = allBadges.filter(b=>{ const p=getProgress(b); return p.cur>=p.max; });
  const totalXP = visited*10 + favs*5 + quizzes*20 + earned.length*50;
  const level = Math.floor(totalXP/200)+1;
  const xpInLevel = totalXP%200;
  const xpPct = Math.round((xpInLevel/200)*100);
el.innerHTML = `
<div class="xp-bar-wrap">
<div class="xp-header">
<div>
<div style="font-size:.72rem;color:var(--text2);font-family:var(--font-mono);text-transform:uppercase;letter-spacing:.08em;margin-bottom:.2rem">Level ${level}</div>
<div class="xp-level">🏅 ${level<3?'Beginner':level<6?'Explorer':level<10?'Globetrotter':level<15?'Scholar':'Atlas Master'}</div>
</div>
<div style="text-align:right">
<div style="font-size:1.3rem;font-weight:900;color:var(--accent)">${totalXP} XP</div>
<div style="font-size:.7rem;color:var(--text2)">${earned.length}/${allBadges.length} badges earned</div>
</div>
</div>
<div class="xp-track"><div class="xp-fill" style="width:${xpPct}%"></div></div>
<div class="xp-label">${xpInLevel} / 200 XP to Level ${level+1}</div>
</div>
<div class="streak-card">
<div style="font-size:2rem">🔥</div>
<div>
<div style="font-size:.78rem;font-weight:800">Exploration Streak</div>
<div style="font-size:.72rem;color:var(--text2)">Keep visiting countries daily to build your streak</div>
</div>
<div style="margin-left:auto;font-size:1.5rem;font-weight:900;color:var(--accent)">${Math.max(1,Math.min(visited,7))} days</div>
</div>
<div style="font-size:.78rem;font-weight:800;color:var(--text2);text-transform:uppercase;letter-spacing:.08em;margin-bottom:.8rem;font-family:var(--font-mono)">🏆 All Badges</div>
<div class="badges-grid">
${allBadges.map(b=>{
const p=getProgress(b);
const done = p.cur>=p.max;
const pct = Math.min(100,Math.round((p.cur/p.max)*100));
        return `<div class="badge-card ${done?'earned':'locked'}">
          <div class="badge-emoji">${b.emoji}</div>
          <div class="badge-name">${b.name}</div>
          <div class="badge-desc">${b.desc}</div>
          ${done ? '<div class="badge-status done">✅ Earned!</div>' : `<div style="background:var(--surface2);border-radius:4px;height:4px;margin-top:.4rem;overflow:hidden"><div style="height:4px;background:var(--accent);width:${pct}%;border-radius:4px"></div></div><div class="badge-status pending">${p.cur}/${p.max}</div>`}
</div>`;
}).join('')}
    </div>`;
}
// ════════════ AI CHAT ASSISTANT ════════════
let chatHistory = [];
function renderAIChat(){
  const el = document.getElementById('aichatContent');
  if(el && el.children.length > 0) return;
  if(!el) return;
  const suggestions = ['Tell me about Japan 🇯🇵','What is the largest country?','Compare India and China','Interesting facts about Africa','What are the 7 wonders?','Explain the Silk Road'];
el.innerHTML = `
<div class="chat-wrap">
<div class="chat-suggestions">
${suggestions.map(s=>`<button class="chat-sug-btn" onclick="sendChatMsg('${s}')">${s}</button>`).join('')}
</div>
<div class="chat-messages" id="chatMessages">
<div class="chat-msg ai">👋 Hello! I am your AI Geography Assistant powered by Claude. Ask me anything about countries, history, cultures, foods, landmarks, or anything else about our amazing world! 🌍</div>
</div>
<div class="chat-input-row">
<textarea class="chat-input" id="chatInput" placeholder="Ask me anything about the world…" rows="1" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendChatFromInput();}"></textarea>
<button class="chat-send-btn" id="chatSendBtn" onclick="sendChatFromInput()">Send 🚀</button>
</div>
    </div>`;
}
function sendChatFromInput(){
  const input = document.getElementById('chatInput');
  if(!input) return;
  const msg = input.value.trim();
  if(!msg) return;
  input.value = '';
  sendChatMsg(msg);
}
async function sendChatMsg(msg){
  const messagesEl = document.getElementById('chatMessages');
  if(!messagesEl) return;
  const sendBtn = document.getElementById('chatSendBtn');
// Add user message
  messagesEl.innerHTML += `<div class="chat-msg user">${msg}</div>`;
  if(sendBtn) sendBtn.disabled = true;
// Add loading
  const loadingId = 'chat-loading-' + Date.now();
  messagesEl.innerHTML += `<div class="chat-msg loading" id="${loadingId}">🤖 Thinking<span id="dots">...</span></div>`;
  messagesEl.scrollTop = messagesEl.scrollHeight;
// Animate dots
  let dotState = 0;
  const dotInterval = setInterval(()=>{
    const d = document.getElementById('dots');
    if(d){ dotState=(dotState+1)%4; d.textContent='.'.repeat(dotState+1); }
  }, 400);
  chatHistory.push({role:'user', content:msg});
const systemPrompt = `You are a friendly, knowledgeable AI Geography Assistant for "Mega Mind Atlas" — an educational world atlas app. You have deep knowledge about all 196 countries, world history, cultures, foods, landmarks, organizations, politics, and geography.
App context: The user is browsing Mega Mind Atlas which contains data on 196 countries, world landmarks, cultural festivals, foods, world organizations, political systems, historical timelines, space facts, and world records.
Be conversational, informative and engaging. Use emojis naturally. Keep responses concise (2-4 paragraphs max) unless asked for detail. If asked about a country, give interesting facts beyond the obvious. If asked to compare, give a balanced view.`;
  try {
    var chatMsgs = [{role:'user',content:'[Context]: '+systemPrompt},{role:'assistant',content:'Understood! Ready to help.'}].concat(chatHistory.slice(-10));
    const reply = await callGroq(chatMsgs, 800);
    chatHistory.push({role:'assistant', content:reply});
    clearInterval(dotInterval);
    const loadingEl = document.getElementById(loadingId);
    if(loadingEl) loadingEl.remove();
// Format reply with line breaks
    const formatted = reply.replace(/\n/g,'<br>');
    messagesEl.innerHTML += `<div class="chat-msg ai">${formatted}</div>`;
  } catch(err){
    clearInterval(dotInterval);
    const loadingEl = document.getElementById(loadingId);
    if(loadingEl) loadingEl.remove();
    var isKey=(err.message&&(err.message.indexOf('API_KEY_MISSING')!==-1||err.message.indexOf('401')!==-1));
    chatHistory.push({role:'assistant', content:'Error: '+(err.message||'unknown')});
    messagesEl.innerHTML += '<div class="chat-msg ai" style="color:var(--accent5)">'+(isKey?'🔑 Please set your Groq API key — click <strong>API Key</strong> button (top-right)':'⚠️ '+(err.message||'AI error'))+'</div>';
  }
  if(sendBtn) sendBtn.disabled = false;
  messagesEl.scrollTop = messagesEl.scrollHeight;
}
// ===== SMART SEARCH BAR (Search + AI) =====
let searchBarMode = 'search'; // 'search' | 'ai'
let saiHistory = [];
let saiLoading = false;
function toggleSearchMode(){
  searchBarMode = searchBarMode === 'search' ? 'ai' : 'search';
  const input = document.getElementById('globalSearch');
  const wrap = input?.closest('.global-search');
  const icon = document.getElementById('searchModeIcon');
  const label = document.getElementById('searchAiLabel');
  const aiPanel = document.getElementById('searchAiPanel');
  const searchResults = document.getElementById('searchResults');
  if(searchBarMode === 'ai'){
    wrap?.classList.add('ai-mode');
    if(icon) icon.textContent = '🤖';
    if(label) label.innerHTML = '🔍 Search';
    if(input) input.placeholder = 'Ask AI anything about the world…';
    searchResults?.classList.remove('open');
    aiPanel?.classList.add('open');
    input?.focus();
  } else {
    wrap?.classList.remove('ai-mode');
    if(icon) icon.textContent = '🔍';
    if(label) label.innerHTML = '🤖 AI';
    if(input) input.placeholder = 'Search countries, currencies, animals, landmarks…';
    aiPanel?.classList.remove('open');
    input?.focus();
  }
  if(input) input.value = '';
}
function smartSearchHandler(){
  if(searchBarMode === 'ai'){
// In AI mode, typing just shows the AI panel (don't trigger regular search)
    const aiPanel = document.getElementById('searchAiPanel');
    const val = document.getElementById('globalSearch')?.value || '';
    if(val.trim()) aiPanel?.classList.add('open');
    return;
  }
// Regular search mode
  globalSearchHandler();
}
function handleSearchKey(e){
  if(e.key === 'Enter'){
    const val = document.getElementById('globalSearch')?.value?.trim();
    if(!val) return;
    if(searchBarMode === 'ai'){
      e.preventDefault();
      askSearchAI(val);
      document.getElementById('globalSearch').value = '';
    }
  }
  if(e.key === 'Escape') closeSearch();
}
async function askSearchAI(question){
  if(saiLoading) return;
  saiLoading = true;
  const messagesEl = document.getElementById('searchAiMessages');
  const sugEl = document.getElementById('searchAiSuggestions');
  const aiPanel = document.getElementById('searchAiPanel');
  const input = document.getElementById('globalSearch');
  if(!messagesEl) return;
// Open panel and switch to AI mode if needed
  if(searchBarMode !== 'ai'){
    searchBarMode = 'ai';
    const wrap = input?.closest('.global-search');
    wrap?.classList.add('ai-mode');
    document.getElementById('searchModeIcon').textContent = '🤖';
    document.getElementById('searchAiLabel').innerHTML = '🔍 Search';
    if(input) input.placeholder = 'Ask AI anything about the world…';
  }
  aiPanel?.classList.add('open');
  if(input) input.value = '';
// Hide suggestions after first use
  if(sugEl) sugEl.style.display = 'none';
// Add user message
  messagesEl.innerHTML += `<div class="sai-msg user">${question}</div>`;
  messagesEl.scrollTop = messagesEl.scrollHeight;
// Loading dots
  const loadId = 'sai-load-' + Date.now();
  messagesEl.innerHTML += `<div class="sai-msg loading" id="${loadId}"><div class="sai-thinking"><div class="sai-dot"></div><div class="sai-dot"></div><div class="sai-dot"></div></div></div>`;
  messagesEl.scrollTop = messagesEl.scrollHeight;
  saiHistory.push({role:'user', content:question});
  try {
    var saiPrompt = 'Answer this geography question in 2-3 sentences max, be friendly, use 1 emoji: ' + question;
    const reply = await callGroq([{role:'user',content:saiPrompt}], 400);
    saiHistory.push({role:'assistant', content:reply});
    document.getElementById(loadId)?.remove();
    messagesEl.innerHTML += `<div class="sai-msg ai">${reply.replace(/\n/g,'<br>')}</div>`;
  } catch(err) {
    document.getElementById(loadId)?.remove();
    var isK=(err.message&&(err.message.indexOf('API_KEY_MISSING')!==-1||err.message.indexOf('401')!==-1));
    messagesEl.innerHTML += '<div class="sai-msg ai">'+(isK?'🔑 Set Groq API key (top-right)':'⚠️ '+(err.message||'AI error'))+'</div>';
  }
  saiLoading = false;
  messagesEl.scrollTop = messagesEl.scrollHeight;
}
// Close AI panel when clicking outside
document.addEventListener('click', e=>{
  if(!e.target.closest('.global-search')){
    document.getElementById('searchAiPanel')?.classList.remove('open');
    document.getElementById('searchResults')?.classList.remove('open');
  }
});
// ════════════════════════════════════════════════════════════════
// VOICE LEARNING SYSTEM
// ════════════════════════════════════════════════════════════════
let voiceTab = 'listen';        // listen | speak | quiz | phrases
let voiceQuizIdx = 0;
let voiceQuizScore = 0;
let voiceQuizAnswered = false;
let voiceQuizList = [];
let isSpeaking = false;
let isRecording = false;
let recognition = null;
// ── Phrase Book Data ─────────────────────────────────────────────────────
const phrasebook = [
// ── GREETINGS ──────────────────────────────────────────────────────────────
  {cat:'Greetings',lang:'Hindi 🇮🇳',        text:'नमस्ते',            translation:'Hello / Greetings',          pronun:'Na-mas-te',        note:'Used at any time of day; hands are pressed together'},
  {cat:'Greetings',lang:'Arabic 🇸🇦',       text:'مرحباً',            translation:'Hello',                      pronun:'Mar-ha-ban',        note:'Standard greeting across Arabic-speaking world'},
  {cat:'Greetings',lang:'Mandarin 🇨🇳',     text:'你好',               translation:'Hello',                      pronun:'Nǐ hǎo',           note:'Literally "you good" — most common greeting'},
  {cat:'Greetings',lang:'Japanese 🇯🇵',     text:'こんにちは',         translation:'Hello / Good afternoon',    pronun:'Ko-n-ni-chi-wa',   note:'Used from late morning to evening; bow while saying it'},
  {cat:'Greetings',lang:'French 🇫🇷',       text:'Bonjour',            translation:'Hello / Good day',          pronun:'Bon-zhoor',         note:'Used until about 6pm; Bonsoir for evening'},
  {cat:'Greetings',lang:'Spanish 🇪🇸',      text:'Hola',               translation:'Hello',                     pronun:'Oh-la',             note:'Informal and universally used in all Spanish-speaking countries'},
  {cat:'Greetings',lang:'Portuguese 🇧🇷',   text:'Olá / Oi',           translation:'Hello / Hey',               pronun:'Oh-lah / Oy',       note:'Oi is very casual Brazilian Portuguese'},
  {cat:'Greetings',lang:'German 🇩🇪',       text:'Guten Tag',          translation:'Good day',                  pronun:'Goo-ten Taak',      note:'Standard formal greeting; Hallo is informal'},
  {cat:'Greetings',lang:'Italian 🇮🇹',      text:'Ciao',               translation:'Hi / Bye (informal)',        pronun:'Chow',              note:'Used for both hello and goodbye between friends'},
  {cat:'Greetings',lang:'Russian 🇷🇺',      text:'Здравствуйте',       translation:'Hello (formal)',             pronun:'Zdra-stvuy-tye',    note:'Very formal; Привет (Pri-vyet) is the informal version'},
  {cat:'Greetings',lang:'Swahili 🇰🇪',      text:'Jambo / Habari',     translation:'Hello / How are you?',      pronun:'Jam-bo / Ha-ba-ri', note:'Jambo is for tourists; Habari is more natural'},
  {cat:'Greetings',lang:'Korean 🇰🇷',       text:'안녕하세요',          translation:'Hello (polite)',             pronun:'An-nyeong-ha-se-yo',note:'Always use polite form with strangers or elders'},
  {cat:'Greetings',lang:'Turkish 🇹🇷',      text:'Merhaba',            translation:'Hello',                     pronun:'Mer-ha-ba',         note:'Merhaba works at any time; Günaydın for good morning'},
  {cat:'Greetings',lang:'Bengali 🇧🇩',      text:'আস্সালামু আলাইকুম', translation:'Peace be upon you',         pronun:'As-sa-la-mu a-lai-kum',note:'Used by Muslim Bengalis; Nomoshkar for Hindus'},
  {cat:'Greetings',lang:'Urdu 🇵🇰',         text:'السلام علیکم',       translation:'Peace be upon you',         pronun:'As-sa-la-mu a-lai-kum',note:'Standard greeting across Pakistan'},
  {cat:'Greetings',lang:'Indonesian 🇮🇩',   text:'Selamat pagi',       translation:'Good morning',              pronun:'Se-la-mat pa-gi',   note:'Siang for afternoon, sore for late afternoon, malam for night'},
  {cat:'Greetings',lang:'Thai 🇹🇭',         text:'สวัสดีครับ/ค่ะ',    translation:'Hello (M/F)',               pronun:'Sa-wat-dee krap/ka',note:'Krap for men, Ka for women; said with hands pressed together'},
  {cat:'Greetings',lang:'Vietnamese 🇻🇳',   text:'Xin chào',           translation:'Hello',                     pronun:'Sin chow',          note:'Six tones in Vietnamese make pronunciation tricky'},
  {cat:'Greetings',lang:'Marathi 🇮🇳',      text:'नमस्कार',           translation:'Greetings (formal)',         pronun:'Na-mas-kar',        note:'Used in Maharashtra, India; more formal than Namaste'},
  {cat:'Greetings',lang:'Greek 🇬🇷',        text:'Γεια σας',           translation:'Hello (formal)',             pronun:'Ya-sas',            note:'Γεια σου (Ya-soo) is informal singular'},
  {cat:'Greetings',lang:'Dutch 🇳🇱',        text:'Hoi / Dag',          translation:'Hi / Goodbye',              pronun:'Hoy / Daakh',       note:'Dag means both hello and goodbye in Dutch!'},
  {cat:'Greetings',lang:'Polish 🇵🇱',       text:'Dzień dobry',        translation:'Good day',                  pronun:'Jen dob-ree',        note:'Cześć (Cheshch) is informal hello'},
  {cat:'Greetings',lang:'Hebrew 🇮🇱',       text:'שלום',               translation:'Peace / Hello / Goodbye',   pronun:'Sha-lom',           note:'Means peace; used for hello AND goodbye'},
  {cat:'Greetings',lang:'Amharic 🇪🇹',      text:'ሰላም',               translation:'Peace / Hello',             pronun:'Se-lam',            note:'Ethiopia\'s official language; also means peace'},
  {cat:'Greetings',lang:'Yoruba 🇳🇬',       text:'Ẹ káàárọ̀',         translation:'Good morning',              pronun:'Eh ka-a-ro',        note:'Nigeria\'s second most spoken language'},
  {cat:'Greetings',lang:'Zulu 🇿🇦',         text:'Sawubona',           translation:'I see you',                 pronun:'Sa-wu-bo-na',       note:'Literally "I see you" — profound philosophy of Ubuntu'},
  {cat:'Greetings',lang:'Tagalog 🇵🇭',      text:'Magandang umaga',    translation:'Good morning',              pronun:'Ma-gan-dang u-ma-ga',note:'Philippines\' national language; umaga=morning, hapon=afternoon'},
  {cat:'Greetings',lang:'Malay 🇲🇾',        text:'Selamat datang',     translation:'Welcome',                   pronun:'Se-la-mat da-tang',  note:'Malaysia\'s official language; also spoken in Brunei & Singapore'},
// ── THANK YOU ──────────────────────────────────────────────────────────────
  {cat:'Thank You',lang:'Hindi 🇮🇳',        text:'धन्यवाद',            translation:'Thank you',                 pronun:'Dhanya-vaad',       note:'Shukriya (शुक्रिया) is also common, from Urdu'},
  {cat:'Thank You',lang:'Arabic 🇸🇦',       text:'شكراً جزيلاً',       translation:'Thank you very much',       pronun:'Shuk-ran ja-zee-lan',note:'Shukran alone is sufficient; Jazeelan adds emphasis'},
  {cat:'Thank You',lang:'Mandarin 🇨🇳',     text:'谢谢你',              translation:'Thank you',                 pronun:'Xiè-xiè nǐ',        note:'Adding 你 (you) makes it slightly more personal'},
  {cat:'Thank You',lang:'Japanese 🇯🇵',     text:'ありがとうございます', translation:'Thank you (formal)',        pronun:'A-ri-ga-tō go-zai-mas',note:'The most polite form; ありがとう is casual'},
  {cat:'Thank You',lang:'French 🇫🇷',       text:'Merci beaucoup',     translation:'Thank you very much',       pronun:'Mer-see bo-koo',     note:'Merci alone works; beaucoup (a lot) adds warmth'},
  {cat:'Thank You',lang:'Spanish 🇪🇸',      text:'Muchas gracias',     translation:'Thank you very much',       pronun:'Moo-chas gra-thyas', note:'Gracias alone is fine; muchas adds "many/much"'},
  {cat:'Thank You',lang:'Portuguese 🇧🇷',   text:'Muito obrigado/a',   translation:'Thank you very much',       pronun:'Mwee-to ob-ri-ga-do',note:'Obrigado (M) / Obrigada (F) — gender changes in Portuguese'},
  {cat:'Thank You',lang:'German 🇩🇪',       text:'Vielen Dank',        translation:'Many thanks',               pronun:'Fee-len Dank',       note:'Danke is casual; Vielen Dank is more formal and warm'},
  {cat:'Thank You',lang:'Italian 🇮🇹',      text:'Grazie mille',       translation:'A thousand thanks',         pronun:'Grat-zee-eh mee-leh',note:'Literally "a thousand thanks" — Italian expressiveness!'},
  {cat:'Thank You',lang:'Russian 🇷🇺',      text:'Большое спасибо',    translation:'Thank you very much',       pronun:'Bol-shoye spa-si-bo', note:'Большое means "big/great"'},
  {cat:'Thank You',lang:'Swahili 🇰🇪',      text:'Asante sana',        translation:'Thank you very much',       pronun:'A-san-teh sa-na',   note:'Asante alone works; sana adds "very much"'},
  {cat:'Thank You',lang:'Korean 🇰🇷',       text:'고맙습니다',          translation:'Thank you (formal)',        pronun:'Go-map-seum-ni-da', note:'감사합니다 (Gam-sa-ham-ni-da) is equally polite'},
  {cat:'Thank You',lang:'Turkish 🇹🇷',      text:'Teşekkür ederim',    translation:'I thank you',               pronun:'Te-shek-kür e-de-rim',note:'Çok teşekkürler = Thank you very much'},
  {cat:'Thank You',lang:'Hebrew 🇮🇱',       text:'תודה רבה',           translation:'Thank you very much',       pronun:'To-da ra-ba',       note:'Toda alone is sufficient; Raba adds "much"'},
  {cat:'Thank You',lang:'Thai 🇹🇭',         text:'ขอบคุณมากครับ/ค่ะ', translation:'Thank you very much',       pronun:'Kop-kun mak krap/ka',note:'Mak = very much; gender suffix changes'},
  {cat:'Thank You',lang:'Greek 🇬🇷',        text:'Ευχαριστώ πολύ',     translation:'Thank you very much',       pronun:'Ef-kha-ri-sto po-li',note:'Ευχαριστώ alone is common; πολύ adds very much'},
// ── PLEASE / SORRY ─────────────────────────────────────────────────────────
  {cat:'Please / Sorry',lang:'Hindi 🇮🇳',   text:'कृपया / माफ़ करें',  translation:'Please / Please forgive',   pronun:'Kri-pa-ya / Maaf ka-ren',note:'Kripaya is formal please; Maaf for apology'},
  {cat:'Please / Sorry',lang:'Arabic 🇸🇦',  text:'من فضلك / آسف',      translation:'Please / Sorry',            pronun:'Min fad-lak / A-sif', note:'Min fadlak (M) / Min fadlik (F) — gender changes'},
  {cat:'Please / Sorry',lang:'French 🇫🇷',  text:'S\'il vous plaît',   translation:'Please (formal)',            pronun:'Seel-voo-play',      note:'S\'il te plaît is informal; literally "if it pleases you"'},
  {cat:'Please / Sorry',lang:'Spanish 🇪🇸', text:'Por favor / Perdón',  translation:'Please / Sorry',            pronun:'Por fa-bor / Per-don',note:'Disculpe is also used for "excuse me"'},
  {cat:'Please / Sorry',lang:'German 🇩🇪',  text:'Bitte / Entschuldigung',translation:'Please / Excuse me',     pronun:'Bit-teh / Ent-shul-di-gung',note:'Entschuldigung is a long word but very commonly used'},
  {cat:'Please / Sorry',lang:'Japanese 🇯🇵',text:'すみません',          translation:'Excuse me / I\'m sorry',   pronun:'Su-mi-ma-sen',       note:'Used both as "excuse me" and a light apology'},
  {cat:'Please / Sorry',lang:'Italian 🇮🇹', text:'Per favore / Scusa',  translation:'Please / Sorry',            pronun:'Per fa-vo-re / Skoo-za',note:'Prego means "you\'re welcome" and also "please go ahead"'},
  {cat:'Please / Sorry',lang:'Russian 🇷🇺', text:'Пожалуйста / Простите',translation:'Please / Forgive me',    pronun:'Po-zha-luy-sta / Pro-stee-tye',note:'Пожалуйста also means "you\'re welcome"!'},
  {cat:'Please / Sorry',lang:'Mandarin 🇨🇳',text:'请 / 对不起',         translation:'Please / Sorry',            pronun:'Qǐng / Duì-bu-qǐ',  note:'不好意思 (Bu hao yi si) is softer, for minor inconveniences'},
  {cat:'Please / Sorry',lang:'Korean 🇰🇷',  text:'주세요 / 죄송합니다', translation:'Please give / Very sorry', pronun:'Ju-se-yo / Joe-song-ham-ni-da',note:'죄송 expresses sincere guilt; 미안 is more casual'},
// ── NUMBERS ────────────────────────────────────────────────────────────────
  {cat:'Numbers',lang:'Hindi 🇮🇳',          text:'एक दो तीन चार पाँच', translation:'One Two Three Four Five',  pronun:'Ek Do Teen Char Panch',note:'Hindi numbers are base for many Indian languages'},
  {cat:'Numbers',lang:'Arabic 🇸🇦',         text:'واحد اثنان ثلاثة أربعة خمسة',translation:'1 2 3 4 5',       pronun:'Waa-hid Ith-naan Tha-la-tha Ar-ba-a Kham-sa',note:'Arabic numbers are written right-to-left'},
  {cat:'Numbers',lang:'Mandarin 🇨🇳',       text:'一 二 三 四 五',       translation:'1 2 3 4 5',               pronun:'Yī Èr Sān Sì Wǔ',  note:'Chinese numbers use simple characters; 4 (sì) sounds like death'},
  {cat:'Numbers',lang:'Japanese 🇯🇵',       text:'一 二 三 四 五',       translation:'1 2 3 4 5',               pronun:'Ichi Ni San Shi Go', note:'Japan has two counting systems: Chinese-origin and native Japanese'},
  {cat:'Numbers',lang:'French 🇫🇷',         text:'Un deux trois quatre cinq',translation:'1 2 3 4 5',          pronun:'Un Duh Twa Kat Sank', note:'French numbers get complex: 70=soixante-dix (60+10), 80=quatre-vingts (4×20)'},
  {cat:'Numbers',lang:'Spanish 🇪🇸',        text:'Uno dos tres cuatro cinco',translation:'1 2 3 4 5',          pronun:'Oo-no Dos Tres Kwa-tro Thin-ko',note:'Spanish numbers are regular and easy to learn!'},
  {cat:'Numbers',lang:'German 🇩🇪',         text:'Eins zwei drei vier fünf',translation:'1 2 3 4 5',           pronun:'Ains Tsvai Drai Feer Fuenf',note:'ü in fünf is a German umlaut — round lips as if saying "oo"'},
  {cat:'Numbers',lang:'Russian 🇷🇺',        text:'Один два три четыре пять',translation:'1 2 3 4 5',           pronun:'A-deen Dva Tree Che-tih-re Pyat',note:'Russian uses the Cyrillic alphabet; numbers change form with nouns'},
  {cat:'Numbers',lang:'Swahili 🇰🇪',        text:'Moja mbili tatu nne tano',translation:'1 2 3 4 5',           pronun:'Mo-ja M-bi-li Ta-tu N-neh Ta-no',note:'Swahili is the most widely spoken African language'},
  {cat:'Numbers',lang:'Korean 🇰🇷',         text:'일 이 삼 사 오',        translation:'1 2 3 4 5',              pronun:'Il Yi Sam Sa O',     note:'Korean has two number systems: Sino-Korean and native Korean'},
// ── FOOD & DINING ──────────────────────────────────────────────────────────
  {cat:'Food & Dining',lang:'Hindi 🇮🇳',    text:'खाना बहुत अच्छा था', translation:'The food was very good',   pronun:'Khana bahut achha tha',note:'Perfect phrase for after a meal in India'},
  {cat:'Food & Dining',lang:'French 🇫🇷',   text:'L\'addition, s\'il vous plaît',translation:'The bill, please', pronun:'La-di-syon seel-voo-play',note:'Essential in French restaurants'},
  {cat:'Food & Dining',lang:'Spanish 🇪🇸',  text:'¿Me puede traer la cuenta?',translation:'Can you bring the bill?',pronun:'Meh pweh-deh tra-er la kwen-ta',note:'More polite than just saying "la cuenta"'},
  {cat:'Food & Dining',lang:'Japanese 🇯🇵', text:'おいしい！',            translation:'Delicious!',               pronun:'O-i-shii',           note:'One of the most useful words in Japan — chefs love hearing it'},
  {cat:'Food & Dining',lang:'Mandarin 🇨🇳', text:'好吃！',               translation:'Tastes good! Delicious!',  pronun:'Hǎo chī',           note:'Direct and enthusiastic — use after every meal in China'},
  {cat:'Food & Dining',lang:'Italian 🇮🇹',  text:'Sono vegetariano/a',   translation:'I am vegetarian',          pronun:'So-no ve-je-ta-ree-a-no',note:'Change ending: vegetariano (M) / vegetariana (F)'},
  {cat:'Food & Dining',lang:'Turkish 🇹🇷',  text:'Çok lezzetliydi!',     translation:'It was very delicious!',   pronun:'Chok lez-zet-li-dee',note:'Turkish cuisine is world-famous — they love food compliments'},
  {cat:'Food & Dining',lang:'Korean 🇰🇷',   text:'잘 먹겠습니다',         translation:'I will eat well (before meal)',pronun:'Jal meok-gess-seum-ni-da',note:'Said before eating, like "itadakimasu" in Japanese'},
  {cat:'Food & Dining',lang:'Arabic 🇸🇦',   text:'بالعافية',             translation:'Bon appétit / Enjoy',      pronun:'Bil-aa-fi-ya',       note:'Said to someone who is eating or has just eaten'},
  {cat:'Food & Dining',lang:'German 🇩🇪',   text:'Guten Appetit!',       translation:'Enjoy your meal!',         pronun:'Goo-ten Ap-pe-teet', note:'Always said before eating in Germany; it\'s impolite not to'},
// ── TRAVEL & DIRECTIONS ────────────────────────────────────────────────────
  {cat:'Travel',lang:'Hindi 🇮🇳',           text:'यह कहाँ है?',         translation:'Where is this?',            pronun:'Yeh ka-haan hai',    note:'Point at a map or sign for context'},
  {cat:'Travel',lang:'French 🇫🇷',          text:'Où est la gare?',     translation:'Where is the train station?',pronun:'Oo-ay la gar',      note:'Gare = station; métro for subway; aéroport for airport'},
  {cat:'Travel',lang:'Spanish 🇪🇸',         text:'¿Dónde está el baño?',translation:'Where is the bathroom?',   pronun:'Don-deh es-ta el ba-nyo',note:'The most essential travel phrase in any language!'},
  {cat:'Travel',lang:'Japanese 🇯🇵',        text:'〜はどこですか?',       translation:'Where is ～?',              pronun:'(Name) wa doko des-ka',note:'Fill in any place name before は — universally understood'},
  {cat:'Travel',lang:'Mandarin 🇨🇳',        text:'去地铁站怎么走?',       translation:'How do I get to the metro?',pronun:'Qù dì-tiě zhàn zěn-me zǒu',note:'Point to a map if pronunciation is unclear'},
  {cat:'Travel',lang:'Italian 🇮🇹',         text:'Mi sono perso/a',     translation:'I am lost',                 pronun:'Mi so-no per-so',    note:'Perso (M) / Persa (F); say this to any local for help'},
  {cat:'Travel',lang:'German 🇩🇪',          text:'Ich verstehe nicht',  translation:'I don\'t understand',       pronun:'Ikh fer-shteh-eh nikht',note:'Germans appreciate when you try to speak German, even imperfectly'},
  {cat:'Travel',lang:'Arabic 🇸🇦',          text:'أين الفندق؟',         translation:'Where is the hotel?',       pronun:'Ai-na al-fun-duq',  note:'Al- is the definite article in Arabic (the)'},
  {cat:'Travel',lang:'Russian 🇷🇺',         text:'Я не понимаю',        translation:'I don\'t understand',       pronun:'Ya nye po-ni-ma-yu', note:'Follow with "Вы говорите по-английски?" (Do you speak English?)'},
  {cat:'Travel',lang:'Thai 🇹🇭',            text:'ไปสนามบิน',           translation:'Going to the airport',      pronun:'Pai sa-naam-bin',   note:'Say to a taxi driver — they\'ll understand immediately'},
// ── EMERGENCY ──────────────────────────────────────────────────────────────
  {cat:'Emergency',lang:'Hindi 🇮🇳',        text:'मुझे मदद चाहिए!',    translation:'I need help!',              pronun:'Mu-jhey ma-dad cha-hi-ye',note:'Shout loudly — people will respond in India'},
  {cat:'Emergency',lang:'Arabic 🇸🇦',       text:'النجدة! / أنقذوني!', translation:'Help! / Save me!',          pronun:'An-naj-da / An-qi-dhu-ni',note:'النجدة is the standard distress call'},
  {cat:'Emergency',lang:'French 🇫🇷',       text:'Au secours! / Appelez la police!',translation:'Help! / Call the police!',pronun:'Oh se-koor / A-peh-lay la po-lees',note:'Au secours is the universal French distress call'},
  {cat:'Emergency',lang:'Spanish 🇪🇸',      text:'¡Ayuda! / ¡Llamen a la policía!',translation:'Help! / Call the police!',pronun:'A-yoo-da / Ya-men a la po-li-see-a',note:'Ay is the "I" sound — Ayuda is universally understood'},
  {cat:'Emergency',lang:'Japanese 🇯🇵',     text:'助けてください！',      translation:'Please help me!',          pronun:'Ta-su-ke-te ku-da-sai',note:'Fire = 火事 (Ka-ji); Thief = 泥棒 (Do-ro-bō)'},
  {cat:'Emergency',lang:'Mandarin 🇨🇳',     text:'救命！/ 帮帮我！',      translation:'Save me! / Help me!',      pronun:'Jiù-mìng / Bang-bang wǒ',note:'救命 literally means "save (my) life" — unmistakable'},
  {cat:'Emergency',lang:'German 🇩🇪',       text:'Hilfe! / Ruf einen Arzt!',translation:'Help! / Call a doctor!', pronun:'Hil-feh / Roof eye-nen Artzt',note:'Notruf (emergency call): Police 110, Fire/Ambulance 112'},
  {cat:'Emergency',lang:'Russian 🇷🇺',      text:'Помогите! / Вызовите скорую!',translation:'Help! / Call ambulance!',pronun:'Po-mo-gi-tye / Vy-zo-vi-tye sko-ru-yu',note:'Emergency number in Russia: 112'},
];
// ── Extended Voice Country Data ───────────────────────────────────────────
const voiceCountryFacts = {
  'India': {
    fullDesc: 'India is the world\'s largest democracy and the most populous country. It spans 3.3 million square kilometres and is home to 1.4 billion people speaking 22 officially recognised languages and over 1,600 dialects. India has the world\'s largest film industry by output (Bollywood), invented the number zero, chess, and yoga.',
    numbers: {one:'Ek (एक)', two:'Do (दो)', three:'Teen (तीन)', four:'Char (चार)', five:'Panch (पाँच)'},
    phrases: ['Namaste — Hello', 'Dhanyavaad — Thank you', 'Haan — Yes', 'Nahi — No', 'Kitna hua — How much does it cost?'],
    capital_pronounce: 'New Del-hi — named after the Hindi word Dilli',
    national_language: 'Hindi (38% of population as first language)',
    interesting: 'India has zero official national language — Hindi and English are used for official purposes alongside 21 other scheduled languages',
  },
  'Japan': {
    fullDesc: 'Japan is an island nation of 125 million people with one of the world\'s most unique cultures. It has 3 writing systems (Hiragana, Katakana, Kanji), the world\'s most awarded Michelin-starred restaurants per capita, and the concept of "wabi-sabi" — finding beauty in imperfection.',
    numbers: {one:'Ichi (いち)', two:'Ni (に)', three:'San (さん)', four:'Shi/Yon (し/よん)', five:'Go (ご)'},
    phrases: ['Konnichiwa — Hello', 'Arigatou — Thank you', 'Sumimasen — Excuse me', 'Itadakimasu — (said before eating)', 'Kawaii — Cute/Adorable'],
    capital_pronounce: 'Tok-yo — means Eastern Capital; was called Edo until 1869',
    national_language: 'Japanese — one of the most geographically isolated major languages',
    interesting: 'Japan has four different alphabets: Hiragana (46 chars), Katakana (46 chars), Kanji (2000+ chars used daily), and Romaji (Roman alphabet)',
  },
  'France': {
    fullDesc: 'France is the world\'s most visited country with 89 million tourists annually. The French language is spoken by 300 million people worldwide. France has won the most Nobel Prizes in literature, invented cinema (Lumière brothers), and has more UNESCO World Heritage Sites than any European country.',
    numbers: {one:'Un/Une', two:'Deux', three:'Trois', four:'Quatre', five:'Cinq'},
    phrases: ['Bonjour — Good day', 'Merci — Thank you', 'S\'il vous plaît — Please', 'Excusez-moi — Excuse me', 'Je ne parle pas français — I don\'t speak French'],
    capital_pronounce: 'Pa-ri — the S is silent; saying "Paris" with S marks you as a tourist',
    national_language: 'French — official in 29 countries; 5th most spoken language worldwide',
    interesting: 'French has two forms of "you": tu (informal, for friends) and vous (formal, for strangers/superiors). Using the wrong one is a major social faux pas',
  },
  'Brazil': {
    fullDesc: 'Brazil is South America\'s giant — the world\'s 5th largest country by area and 7th by population. The Amazon Rainforest covers 60% of Brazil and produces 20% of the world\'s oxygen. Brazil is the only Portuguese-speaking nation in the Americas and the world\'s largest.',
    numbers: {one:'Um/Uma', two:'Dois/Duas', three:'Três', four:'Quatro', five:'Cinco'},
    phrases: ['Olá / Oi — Hello', 'Obrigado/a — Thank you', 'Por favor — Please', 'Fala inglês? — Do you speak English?', 'Saudade — Longing/nostalgia (untranslatable)'],
    capital_pronounce: 'Bra-zee-li-a — purpose-built capital, designed in the shape of an airplane',
    national_language: 'Portuguese — Brazilian Portuguese has absorbed Tupi, African, and other influences',
    interesting: '"Saudade" is a uniquely Brazilian-Portuguese word with no English equivalent — a deep emotional longing for someone or something absent. It is considered the soul of Brazilian music.',
  },
  'China': {
    fullDesc: 'China is the world\'s most populous country (1.4 billion) and second-largest economy. Chinese civilisation is one of the oldest, with 4,000+ years of continuous history. China invented paper, printing, gunpowder, and the compass — the four great inventions that changed human history.',
    numbers: {one:'Yī (一)', two:'Èr (二)', three:'Sān (三)', four:'Sì (四)', five:'Wǔ (五)'},
    phrases: ['Nǐ hǎo — Hello', 'Xièxiè — Thank you', 'Bùhǎo yìsi — Excuse me/I\'m embarrassed', 'Méiyǒu wèntí — No problem', 'Mànmàn chī — Eat slowly (Bon appétit)'],
    capital_pronounce: 'Bay-jing — literally "Northern Capital"; was called Peking in older English',
    national_language: 'Mandarin (Pǔtōnghuà) — but China has 297 living languages',
    interesting: 'The number 4 (sì) is considered extremely unlucky in China because it sounds like "death" (sǐ). Buildings often skip floor 4, phone numbers without 4 cost more, and some hospitals have no Room 4.',
  },
};
// ── Render voice panel ───────────────────────────────────────────────────
function renderVoice(){
  const el = document.getElementById('voiceContent');
  if(el && el.children.length > 0) return;
  if(!el) return;
el.innerHTML = `
<div class="voice-tab-bar">
<button class="voice-tab active-vtab" id="vtab-listen" onclick="switchVoiceTab('listen',this)">🔊 Listen & Learn</button>
<button class="voice-tab" id="vtab-speak" onclick="switchVoiceTab('speak',this)">🎙️ Speak & Identify</button>
<button class="voice-tab" id="vtab-quiz" onclick="switchVoiceTab('quiz',this)">🧠 Voice Quiz</button>
<button class="voice-tab" id="vtab-phrases" onclick="switchVoiceTab('phrases',this)">💬 Phrase Book</button>
</div>
    <div id="voiceTabContent"></div>`;
  buildVoiceTab();
}
function switchVoiceTab(tab, btn){
  voiceTab = tab;
  document.querySelectorAll('.voice-tab').forEach(b=>b.classList.remove('active-vtab'));
  btn.classList.add('active-vtab');
  buildVoiceTab();
}
function buildVoiceTab(){
  const el = document.getElementById('voiceTabContent');
  if(!el) return;
  if(voiceTab === 'listen') buildListenTab(el);
  else if(voiceTab === 'speak') buildSpeakTab(el);
  else if(voiceTab === 'quiz') buildVoiceQuiz(el);
  else if(voiceTab === 'phrases') buildPhraseBook(el);
}
// ── LISTEN TAB ────────────────────────────────────────────────────────────
function buildListenTab(el){
  const sample = [...countries].sort(()=>Math.random()-.5).slice(0,12);
el.innerHTML = `
<div style="background:var(--surface2);border:1px solid var(--border);border-radius:16px;padding:1rem 1.2rem;margin-bottom:1.2rem;font-size:.82rem;color:var(--text2);line-height:1.6">
🔊 Click <strong>Speak</strong> — hear name, capital, language, population, GDP, landmark & fun fact for each country
</div>
<div class="two-col" id="listenGrid">
      ${sample.map(c=>`
        <div class="listen-card">
          <div class="listen-card-top">
            <div class="listen-flag">${c.flag}</div>
            <div style="flex:1">
              <div style="font-size:.95rem;font-weight:900">${c.name}</div>
              <div style="font-size:.7rem;color:var(--accent);font-weight:700">${c.capital} · ${c.region}</div>
            </div>
            <button class="speak-btn" id="spk-${c.name.replace(/\s/g,'_')}" onclick="speakCountryFull('${c.name.replace(/'/g,"\\'")}',this)">🔊 Speak</button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:.4rem;margin:.6rem 0">
            <div style="font-size:.7rem;color:var(--text2)">👥 <strong>${c.population}</strong></div>
            <div style="font-size:.7rem;color:var(--text2)">📐 <strong>${c.area}</strong></div>
            <div style="font-size:.7rem;color:var(--text2)">💰 <strong>${c.gdp}</strong></div>
            <div style="font-size:.7rem;color:var(--text2)">🌡️ <strong>${c.climate}</strong></div>
          </div>
          <div style="font-size:.75rem;color:var(--text2);line-height:1.55;margin-bottom:.5rem">${c.funfact}</div>
          <div style="font-size:.72rem;color:var(--text2);margin-bottom:.5rem">🏔️ <em>${c.landmark}</em></div>
          <div style="display:flex;flex-wrap:wrap;gap:.3rem">
            <span class="pronunciation-chip">🗣️ ${c.language.split('/')[0]}</span>
            <span class="pronunciation-chip">✝️ ${c.religion.split('/')[0]}</span>
            <span class="pronunciation-chip">⚽ ${c.sport.split('/')[0]}</span>
            <span class="pronunciation-chip">🍽️ ${c.food.split(',')[0].trim()}</span>
          </div>
</div>`).join('')}
</div>
<div style="text-align:center;margin-top:1.2rem">
<button onclick="refreshListenGrid()" style="background:var(--surface2);border:1px solid var(--border);border-radius:12px;padding:.6rem 1.5rem;font-family:var(--font-body);font-size:.82rem;font-weight:700;cursor:pointer;color:var(--text)">🔄 Load 12 More Countries</button>
    </div>`;
}
function speakCountryFull(name, btn){
  const c = countries.find(x=>x.name===name);
  if(!c || !window.speechSynthesis) return;
  if(isSpeaking){ window.speechSynthesis.cancel(); isSpeaking=false; if(btn){btn.textContent='🔊 Speak';btn.classList.remove('speaking');} return; }
  const text = `${c.name}. Located in ${c.region}. Capital city: ${c.capital}. Population: ${c.population}. Area: ${c.area}. Language: ${c.language.split('/')[0]}. Currency: ${c.currency.split('(')[0].trim()}. GDP: ${c.gdp}. Climate: ${c.climate}. Religion: ${c.religion.split('/')[0]}. National sport: ${c.sport.split('/')[0]}. Famous landmark: ${c.landmark}. Traditional food: ${c.food}. Government: ${c.government}. Fun fact: ${c.funfact}`;
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 0.85; utter.pitch = 1.05; utter.volume = 1;
  utter.onstart = ()=>{ isSpeaking=true; if(btn){btn.textContent='⏹ Stop';btn.classList.add('speaking');} };
  utter.onend = utter.onerror = ()=>{ isSpeaking=false; if(btn){btn.textContent='🔊 Speak';btn.classList.remove('speaking');} };
  window.speechSynthesis.speak(utter);
}
function refreshListenGrid(){
  const el = document.getElementById('voiceTabContent');
  if(el){ el.innerHTML=''; buildListenTab(el); }
}
function speakCountry(name){
  const c = countries.find(x=>x.name===name);
  if(!c || !window.speechSynthesis) return;
  if(isSpeaking){ window.speechSynthesis.cancel(); isSpeaking=false; return; }
  const btn = document.getElementById('spk-'+name.replace(/\s/g,'_'));
  const text = `${c.name}. Capital: ${c.capital}. ${c.funfact}`;
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 0.88; utter.pitch = 1.05; utter.volume = 1;
  utter.onstart = ()=>{ isSpeaking=true; if(btn){btn.textContent='⏹ Stop';btn.classList.add('speaking');} };
  utter.onend = utter.onerror = ()=>{ isSpeaking=false; if(btn){btn.textContent='🔊 Speak';btn.classList.remove('speaking');} };
  window.speechSynthesis.speak(utter);
}
// ── SPEAK TAB ─────────────────────────────────────────────────────────────
function buildSpeakTab(el){
  const supported = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
  if(!supported){
el.innerHTML = `<div style="text-align:center;padding:3rem;background:var(--card);border:1px solid var(--border);border-radius:20px">
<div style="font-size:2.5rem;margin-bottom:.8rem">🎙️</div>
<div style="font-size:1rem;font-weight:800;margin-bottom:.5rem">Microphone Not Available</div>
<div style="font-size:.82rem;color:var(--text2)">Speech recognition requires Chrome or Edge browser and microphone permission.</div>
    </div>`;
    return;
  }
el.innerHTML = `
<div style="background:var(--card);border:1px solid var(--border);border-radius:20px;padding:1.4rem;margin-bottom:1rem;">
<div class="mic-btn-wrap">
<div style="font-size:1rem;font-weight:800;margin-bottom:.3rem;text-align:center">Say a country name!</div>
<div style="font-size:.78rem;color:var(--text2);margin-bottom:1.2rem;text-align:center">Press the mic, speak a country name, and we'll find it</div>
<button class="mic-btn" id="mainMicBtn" onclick="toggleRecording()">🎙️</button>
<div class="mic-status" id="micStatus">Tap the mic to start speaking</div>
<div class="mic-transcript" id="micTranscript" style="width:100%;max-width:400px">Your words will appear here…</div>
</div>
<div id="speakResult"></div>
</div>
<div style="background:var(--surface2);border:1px solid var(--border);border-radius:14px;padding:.9rem 1.1rem;font-size:.78rem;color:var(--text2);line-height:1.6">
💡 <strong>Try saying:</strong> "India", "Japan", "Brazil", "South Africa", "Australia", "United Kingdom", "Canada"…
    </div>`;
}
function toggleRecording(){
  if(isRecording) stopRecording();
  else startRecording();
}
function startRecording(){
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!SpeechRec) return;
  recognition = new SpeechRec();
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.lang = 'en-US';
  const btn = document.getElementById('mainMicBtn');
  const status = document.getElementById('micStatus');
  const transcript = document.getElementById('micTranscript');
  recognition.onstart = ()=>{
    isRecording = true;
    if(btn){ btn.classList.add('recording'); btn.textContent='⏹'; }
    if(status) status.textContent = '🔴 Listening…';
    if(transcript) transcript.textContent = '…';
  };
  recognition.onresult = e=>{
    const t = Array.from(e.results).map(r=>r[0].transcript).join('');
    if(transcript) transcript.textContent = '"'+t+'"';
  };
  recognition.onend = e=>{
    isRecording = false;
    if(btn){ btn.classList.remove('recording'); btn.textContent='🎙️'; }
    if(status) status.textContent = 'Tap the mic to speak again';
    const t = transcript?.textContent.replace(/"/g,'').trim() || '';
    if(t && t !== '…') matchSpokenCountry(t);
  };
  recognition.onerror = err=>{
    isRecording = false;
    if(btn){ btn.classList.remove('recording'); btn.textContent='🎙️'; }
    if(status) status.textContent = '⚠️ Error: '+err.error+'. Try again.';
  };
  recognition.start();
}
function stopRecording(){
  if(recognition) recognition.stop();
}
function matchSpokenCountry(spoken){
  const q = spoken.toLowerCase().trim();
  const resultEl = document.getElementById('speakResult');
  if(!resultEl) return;
// Find best match
  let best = null, bestScore = 0;
  countries.forEach(c=>{
    const name = c.name.toLowerCase();
    if(name === q){ best=c; bestScore=100; return; }
    if(name.includes(q) || q.includes(name)){
      const score = Math.max(name.includes(q)?q.length/name.length:0, q.includes(name)?name.length/q.length:0)*90;
      if(score>bestScore){ best=c; bestScore=score; }
    }
// Fuzzy: check word overlap
    const nWords = name.split(' '), qWords = q.split(' ');
    const overlap = qWords.filter(w=>nWords.some(n=>n.startsWith(w.substring(0,4)))).length;
    if(overlap>0 && overlap/qWords.length*80 > bestScore){ best=c; bestScore=overlap/qWords.length*80; }
  });
  if(best && bestScore > 20){
resultEl.innerHTML = `
<div class="voice-result">
<div class="voice-result-flag">${best.flag}</div>
<div class="voice-result-name">${best.name}</div>
<div class="voice-result-info">${best.capital} · ${best.region} · ${best.population}</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin-bottom:.8rem">
${[
{l:'💰 GDP',v:best.gdp},{l:'🌡️ Climate',v:best.climate},
{l:'🗣️ Language',v:best.language.split('/')[0]},{l:'💱 Currency',v:best.currency.split('(')[0].trim()}
].map(s=>`<div style="background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:.5rem .7rem"><div style="font-size:.62rem;color:var(--text2);text-transform:uppercase;letter-spacing:.06em">${s.l}</div><div style="font-size:.8rem;font-weight:700">${s.v}</div></div>`).join('')}
</div>
<div style="background:var(--surface2);border:1px solid var(--border);border-left:3px solid var(--accent2);border-radius:10px;padding:.6rem .8rem;font-size:.78rem;color:var(--text2);line-height:1.55;margin-bottom:.8rem">💡 ${best.funfact}</div>
<div style="display:flex;gap:.6rem;flex-wrap:wrap">
<button onclick="speakCountry('${best.name.replace(/'/g,"\\'")}','full')" style="background:linear-gradient(135deg,var(--accent),var(--accent4));border:none;border-radius:10px;color:#fff;padding:.5rem 1.1rem;font-family:var(--font-body);font-size:.8rem;font-weight:700;cursor:pointer">🔊 Hear About ${best.name}</button>
<button onclick="goToCountry('${best.name.replace(/'/g,"\\'")}',null)" style="background:var(--surface2);border:1px solid var(--border);border-radius:10px;color:var(--text);padding:.5rem 1.1rem;font-family:var(--font-body);font-size:.8rem;font-weight:700;cursor:pointer">Open Profile →</button>
</div>
      </div>`;
  } else {
resultEl.innerHTML = `<div class="voice-result" style="text-align:center">
<div style="font-size:2rem;margin-bottom:.5rem">😕</div>
<div style="font-weight:800;margin-bottom:.3rem">Couldn't find "${spoken}"</div>
<div style="font-size:.8rem;color:var(--text2)">Try speaking more clearly or try a different country name.</div>
    </div>`;
  }
}
// ── VOICE QUIZ ────────────────────────────────────────────────────────────
function buildVoiceQuiz(el){
  voiceQuizList = [...countries].sort(()=>Math.random()-.5).slice(0,20);
  voiceQuizIdx = 0; voiceQuizScore = 0;
el.innerHTML = `
<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem">
<div style="font-size:.78rem;color:var(--text2)">Question <span id="vqIdx">1</span> / 20</div>
<div class="vquiz-score">Score: <span id="vqScore">0</span></div>
</div>
<div style="background:var(--surface2);border-radius:10px;height:6px;overflow:hidden;margin-bottom:1.2rem"><div id="vqBar" style="height:6px;border-radius:6px;background:linear-gradient(90deg,var(--accent),var(--accent4));width:0%;transition:width .4s"></div></div>
    <div id="vqCard"></div>`;
  showVoiceQuizQ();
}
function showVoiceQuizQ(){
  const card = document.getElementById('vqCard');
  if(!card) return;
  if(voiceQuizIdx >= voiceQuizList.length){
    const pct = Math.round(voiceQuizScore/voiceQuizList.length*100);
card.innerHTML = `<div class="vquiz-card">
<div style="font-size:3rem;margin-bottom:.6rem">${pct>=80?'🏆':pct>=60?'🎉':'📚'}</div>
<div class="vquiz-score" style="font-size:2rem;margin-bottom:.3rem">${voiceQuizScore}/${voiceQuizList.length}</div>
<div style="font-size:1rem;font-weight:700;margin-bottom:.3rem">${pct}% Correct</div>
<div style="font-size:.82rem;color:var(--text2);margin-bottom:1.2rem">${pct>=80?'Outstanding! You really know your geography!':pct>=60?'Great job! Keep exploring.':'Keep studying — you\'ll get there!'}</div>
<button onclick="buildVoiceQuiz(document.getElementById('voiceTabContent'))" style="background:linear-gradient(135deg,var(--accent),var(--accent4));border:none;border-radius:14px;color:#fff;padding:.75rem 1.8rem;font-family:var(--font-body);font-size:.9rem;font-weight:800;cursor:pointer">🔄 Play Again</button>
    </div>`;
    return;
  }
  const c = voiceQuizList[voiceQuizIdx];
  const wrongPool = countries.filter(x=>x.name!==c.name).sort(()=>Math.random()-.5).slice(0,3);
  const opts = [c,...wrongPool].sort(()=>Math.random()-.5);
  const types = ['name','capital','flag'];
  const qType = types[Math.floor(Math.random()*types.length)];
  let qText='', qHint='', qDisplay='';
  if(qType==='name'){
    qDisplay=`<div class="vquiz-flag">${c.flag}</div>`;
    qText='Which country is this?';
    qHint='Look at the flag and choose the correct country';
  } else if(qType==='capital'){
    qDisplay=`<div style="font-size:1.3rem;font-weight:900;color:var(--accent);margin:1rem 0">${c.capital}</div>`;
    qText=`Which country has this capital?`;
    qHint='Identify the country from its capital city';
  } else {
    qDisplay=`<div class="vquiz-flag">${c.flag}</div>`;
    qText=`What is the capital of ${c.name}?`;
    qHint='Choose the correct capital city';
    const capOpts = [c,...wrongPool].sort(()=>Math.random()-.5).map(x=>x.capital);
card.innerHTML = `<div class="vquiz-card">
${qDisplay}
<div class="vquiz-question">${qText}</div>
<div class="vquiz-hint">${qHint}</div>
<div class="vquiz-opts">${capOpts.map(cap=>`<button class="vquiz-opt" onclick="answerVoiceQuiz('${cap.replace(/'/g,"\\'")}','${c.capital.replace(/'/g,"\\'")}','${c.name.replace(/'/g,"\\'")}',this)">${cap}</button>`).join('')}</div>
    </div>`;
    document.getElementById('vqBar').style.width = Math.round(voiceQuizIdx/voiceQuizList.length*100)+'%';
    document.getElementById('vqIdx').textContent = voiceQuizIdx+1;
    return;
  }
  const optBtns = opts.map(o=>
    qType==='capital'
      ? `<button class="vquiz-opt" onclick="answerVoiceQuiz('${o.name.replace(/'/g,"\\'")}','${c.name.replace(/'/g,"\\'")}','${c.name.replace(/'/g,"\\'")}',this)">${o.flag} ${o.name}</button>`
      : `<button class="vquiz-opt" onclick="answerVoiceQuiz('${o.name.replace(/'/g,"\\'")}','${c.name.replace(/'/g,"\\'")}','${c.name.replace(/'/g,"\\'")}',this)">${o.flag} ${o.name}</button>`
  ).join('');
card.innerHTML = `<div class="vquiz-card">
${qDisplay}
<div class="vquiz-question">${qText}</div>
<div class="vquiz-hint">${qHint}</div>
<div class="vquiz-opts">${optBtns}</div>
  </div>`;
  document.getElementById('vqBar').style.width = Math.round(voiceQuizIdx/voiceQuizList.length*100)+'%';
  document.getElementById('vqIdx').textContent = voiceQuizIdx+1;
}
function answerVoiceQuiz(chosen, correct, countryName, btn){
  if(voiceQuizAnswered) return;
  voiceQuizAnswered = true;
  const isCorrect = chosen === correct;
  if(isCorrect){ voiceQuizScore++; document.getElementById('vqScore').textContent = voiceQuizScore; }
  document.querySelectorAll('.vquiz-opt').forEach(b=>{
    b.disabled = true;
    if(b === btn) b.classList.add(isCorrect?'correct':'wrong');
    else if(b.textContent.includes(correct) || b.onclick?.toString().includes(correct)) b.classList.add('correct');
  });
// Speak feedback
  const feedbackText = isCorrect ? `Correct! Well done!` : `Wrong. The correct answer was ${correct}.`;
  if(window.speechSynthesis){
    const u = new SpeechSynthesisUtterance(feedbackText);
    u.rate=0.95; u.volume=0.7;
    window.speechSynthesis.speak(u);
  }
  const card = document.querySelector('.vquiz-card');
  if(card){
    const fb = document.createElement('div');
    fb.className = 'vquiz-feedback '+(isCorrect?'correct':'wrong');
    fb.innerHTML = isCorrect ? `✅ Correct!` : `❌ Answer: ${correct}`;
    card.appendChild(fb);
    const nextBtn = document.createElement('button');
    nextBtn.style.cssText='margin-top:.9rem;background:linear-gradient(135deg,var(--accent),var(--accent4));border:none;border-radius:12px;color:#fff;padding:.6rem 1.6rem;font-family:var(--font-body);font-size:.88rem;font-weight:800;cursor:pointer;';
    nextBtn.textContent='Next →';
    nextBtn.onclick=()=>{ voiceQuizAnswered=false; voiceQuizIdx++; showVoiceQuizQ(); };
    card.appendChild(nextBtn);
  }
}
// ── PHRASE BOOK ───────────────────────────────────────────────────────────
function buildPhraseBook(el){
  const cats = [...new Set(phrasebook.map(p=>p.cat))];
  const catBtns = cats.map((c,i)=>`<button class="filter-chip${i===0?' active-chip':''}" onclick="filterPhrases('${c}',this)">${c}</button>`).join('');
el.innerHTML = `
<div style="background:var(--surface2);border:1px solid var(--border);border-radius:16px;padding:1rem 1.2rem;margin-bottom:1rem;font-size:.82rem;color:var(--text2);line-height:1.6">
🌍 <strong>${phrasebook.length}+ phrases</strong> across 8 categories & 20+ languages · Cultural notes included · Click 🔊 to hear pronunciation
</div>
<div style="display:flex;gap:.4rem;flex-wrap:wrap;margin-bottom:1.2rem" id="phraseCatBtns">${catBtns}</div>
<div id="phraseList"></div>
<div style="margin-top:1.5rem">
<div style="font-size:.78rem;font-weight:800;color:var(--text2);text-transform:uppercase;letter-spacing:.08em;margin-bottom:.8rem;font-family:var(--font-mono)">🔍 Country Language Deep-Dives</div>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:.8rem" id="langDiveGrid"></div>
    </div>`;
  renderPhraseList(cats[0]);
  buildLangDiveGrid();
}
function buildLangDiveGrid(){
  const g=document.getElementById('langDiveGrid');
  if(!g) return;
  g.innerHTML=Object.entries(voiceCountryFacts).map(([name,data])=>{
    const c=countries.find(x=>x.name===name);
    if(!c) return '';
return `<div style="background:var(--card);border:1px solid var(--border);border-radius:16px;padding:1rem;cursor:pointer;transition:all .2s" onclick="openCountryLangDeepDive('${name}')" onmouseover="this.style.borderColor='var(--accent)'" onmouseout="this.style.borderColor='var(--border)'">
<div style="font-size:2rem;margin-bottom:.4rem">${c.flag}</div>
<div style="font-size:.9rem;font-weight:800;margin-bottom:.2rem">${name}</div>
<div style="font-size:.7rem;color:var(--text2)">${data.national_language.split('—')[0].trim()}</div>
<div class="card-tap-hint">Tap for language guide</div>
    </div>`;
  }).join('');
}
function filterPhrases(cat,btn){
  document.querySelectorAll('#phraseCatBtns .filter-chip').forEach(b=>b.classList.remove('active-chip'));
  btn.classList.add('active-chip');
  renderPhraseList(cat);
}
function renderPhraseList(cat){
  const el=document.getElementById('phraseList');
  if(!el) return;
  const filtered=phrasebook.filter(p=>p.cat===cat);
el.innerHTML=`
<div style="display:grid;grid-template-columns:auto 1fr 1fr 1fr 1.5fr auto;gap:.4rem;padding:.4rem .8rem;background:var(--surface2);border-radius:10px;margin-bottom:.5rem;font-size:.62rem;font-weight:800;color:var(--text2);text-transform:uppercase;letter-spacing:.07em">
<div>Lang</div><div>Phrase</div><div>Meaning</div><div>Pronounce</div><div>Cultural Note</div><div></div>
</div>
    ${filtered.map(p=>`<div class="phrase-card" style="display:grid;grid-template-columns:auto 1fr 1fr 1fr 1.5fr auto;gap:.6rem;align-items:start">
      <div class="phrase-lang" style="min-width:72px">${p.lang}</div>
      <div class="phrase-text">${p.text}</div>
      <div class="phrase-translation">${p.translation}</div>
      <div class="phrase-pronun">/${p.pronun}/</div>
      <div style="font-size:.68rem;color:var(--text2);line-height:1.45;font-style:italic">${p.note}</div>
      <button onclick="speakPhrase(this.dataset.t,this.dataset.l,this)" data-t="${p.text.replace(/"/g,'&quot;')}" data-l="${p.lang.replace(/"/g,'&quot;')}" style="background:var(--surface2);border:1px solid var(--border);border-radius:8px;padding:.3rem .55rem;cursor:pointer;font-size:.82rem">🔊</button>
    </div>`).join('')}`;
}
function openCountryLangDeepDive(name){
  const data=voiceCountryFacts[name];
  const c=countries.find(x=>x.name===name);
  if(!data||!c) return;
  const numHtml=Object.entries(data.numbers).map(([k,v])=>`<div style="background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:.5rem .7rem;text-align:center"><div style="font-size:.62rem;color:var(--text2);text-transform:uppercase">${k}</div><div style="font-weight:800;font-size:.9rem;margin-top:.15rem">${v}</div></div>`).join('');
  const phrHtml=data.phrases.map(p=>`<div style="display:flex;align-items:center;gap:.7rem;padding:.5rem 0;border-bottom:1px solid var(--border)"><span style="font-size:.85rem;font-weight:700;min-width:130px">${p.split('—')[0].trim()}</span><span style="color:var(--text2);font-size:.78rem;flex:1">${(p.split('—')[1]||'').trim()}</span></div>`).join('');
  openExpModal(c.flag,name+' Language Guide',data.national_language,
`<div class="exp-modal-desc">${data.fullDesc}</div>
<div class="exp-modal-fact" style="margin-bottom:.9rem"><strong>🗣️ Key Phrases</strong>${phrHtml}</div>
<div class="exp-modal-fact" style="margin-bottom:.9rem"><strong>🔢 Numbers 1–5</strong><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:.4rem;margin-top:.5rem">${numHtml}</div></div>
<div class="exp-modal-fact" style="margin-bottom:.9rem"><strong>🏙️ Capital Pronunciation</strong>${data.capital_pronounce}</div>
     <div class="exp-modal-fact"><strong>💡 Fascinating Language Fact</strong>${data.interesting}</div>`);
}
function speakPhrase(text, langHint, btn){
  if(!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 0.82; utter.pitch = 1.1; utter.volume = 1;
// Try to set language
  const langMap = {'Hindi':'hi-IN','Arabic':'ar-SA','Mandarin':'zh-CN','Japanese':'ja-JP','French':'fr-FR','Spanish':'es-ES','Portuguese':'pt-BR','German':'de-DE','Italian':'it-IT','Russian':'ru-RU','Korean':'ko-KR','Turkish':'tr-TR','Swahili':'sw-KE'};
  const langKey = Object.keys(langMap).find(k=>langHint.includes(k));
  if(langKey) utter.lang = langMap[langKey];
  if(btn){ btn.textContent='🔉'; setTimeout(()=>btn.textContent='🔊',2000); }
  window.speechSynthesis.speak(utter);
}

// ════════ LANDING PAGE ════════
function goBackHome(){
  const app = document.getElementById('mainApp');
  const lp  = document.getElementById('landingPage');
  // Animate app out
  app.style.transition = 'opacity .35s ease, transform .35s ease';
  app.style.opacity = '0';
  app.style.transform = 'scale(.98)';
  setTimeout(()=>{
    app.style.display = 'none';
    app.style.opacity = '';
    app.style.transform = '';
    // Show landing
    lp.style.display = 'block';
    lp.style.opacity  = '0';
    lp.style.transform = 'scale(1.02)';
    lp.style.transition = 'opacity .35s ease, transform .35s ease';
    document.body.classList.add('on-landing');
    document.body.style.overflow = 'auto';
    document.body.style.height   = 'auto';
    requestAnimationFrame(()=>{
      lp.style.opacity   = '1';
      lp.style.transform = 'scale(1)';
      lp.scrollTo({top: 0, behavior: 'smooth'});
    });
  }, 350);
}

function enterApp(){
  const lp = document.getElementById('landingPage');
  const app = document.getElementById('mainApp');
  lp.style.transition = 'opacity .4s ease, transform .4s ease';
  lp.style.opacity = '0';
  lp.style.transform = 'scale(1.02)';
  setTimeout(()=>{
    lp.style.display = 'none';
    app.style.display = 'block';
    document.body.classList.remove('on-landing');
    document.body.style.overflow = 'hidden';
    document.body.style.height = '100vh';
    // Check PIN lock after app is shown
    checkAndShowPinLock();
  }, 400);
}
function scrollToFeatures(){
  document.getElementById('featuresSection').scrollIntoView({behavior:'smooth'});
}
// Set body class for landing overflow
document.body.classList.add('on-landing');


// ═══════════════════════════════════════════
// PIN LOCK SYSTEM
// ═══════════════════════════════════════════
let pinBuffer = '';
let setupStep = 'set';   // 'set' | 'confirm'
let pinFirst  = '';
let setupMode = 'new';   // 'new' | 'change'

function initPinLock(){
  const storedPin = localStorage.getItem('mma_pin');
  // Update settings UI
  const toggle = document.getElementById('pinLockToggle');
  const changeRow = document.getElementById('pinChangeRow');
  const removeRow = document.getElementById('pinRemoveRow');
  if(storedPin){
    if(toggle){ toggle.textContent = 'Active 🔒'; toggle.classList.add('active-toggle'); }
    if(changeRow) changeRow.style.display = '';
    if(removeRow) removeRow.style.display = '';
    // Show lock screen
    showPinLockScreen();
  } else {
    if(toggle){ toggle.textContent = 'Set PIN'; toggle.classList.remove('active-toggle'); }
    if(changeRow) changeRow.style.display = 'none';
    if(removeRow) removeRow.style.display = 'none';
  }
}

function showPinLockScreen(){
  const overlay = document.getElementById('pinLockOverlay');
  if(!overlay) return;
  overlay.classList.add('active');
  overlay.style.display = 'flex';
  pinBuffer = '';
  updatePinDots('pd', 0);
  document.getElementById('pinError').textContent = '';
  document.getElementById('pinOverlayTitle').textContent = 'App Locked';
  document.getElementById('pinOverlaySub').textContent = 'Enter your 4-digit PIN to continue';
}

function pinPress(n){
  if(pinBuffer.length >= 4) return;
  pinBuffer += n;
  updatePinDots('pd', pinBuffer.length);
  if(pinBuffer.length === 4) setTimeout(verifyPin, 150);
}

function pinDelete(){
  pinBuffer = pinBuffer.slice(0, -1);
  updatePinDots('pd', pinBuffer.length);
  document.getElementById('pinError').textContent = '';
}

function verifyPin(){
  const stored = localStorage.getItem('mma_pin');
  if(pinBuffer === stored){
    // Correct!
    const overlay = document.getElementById('pinLockOverlay');
    overlay.style.transition = 'opacity .3s';
    overlay.style.opacity = '0';
    setTimeout(()=>{ overlay.classList.remove('active'); overlay.style.display='none'; overlay.style.opacity='1'; overlay.style.transition=''; }, 300);
    pinBuffer = '';
  } else {
    // Wrong PIN
    document.getElementById('pinError').textContent = '❌ Wrong PIN. Try again.';
    // Shake dots
    for(let i=0;i<4;i++){
      const d = document.getElementById('pd'+i);
      if(d){ d.classList.add('shake'); setTimeout(()=>d.classList.remove('shake'),400); }
    }
    pinBuffer = '';
    setTimeout(()=>{ updatePinDots('pd',0); document.getElementById('pinError').textContent=''; }, 500);
  }
}

function updatePinDots(prefix, count){
  for(let i=0;i<4;i++){
    const d = document.getElementById(prefix+i);
    if(d){ d.classList.toggle('filled', i < count); }
  }
}

// ── Setup PIN ────────────────────────────────
function openPinSetup(mode = 'new'){
  setupMode = mode;
  setupStep = 'set';
  pinFirst  = '';
  pinBuffer = '';
  const overlay = document.getElementById('pinSetupOverlay');
  const icon    = document.getElementById('pinSetupIcon');
  const title   = document.getElementById('pinSetupTitle');
  const sub     = document.getElementById('pinSetupSub');
  overlay.classList.add('active');
  overlay.style.display = 'flex';
  icon.textContent  = mode === 'change' ? '🔑' : '🔐';
  title.textContent = mode === 'change' ? 'Change PIN' : 'Set PIN Lock';
  sub.textContent   = 'Enter a new 4-digit PIN';
  updatePinDots('sd', 0);
  document.getElementById('pinSetupError').textContent = '';
}

function closePinSetup(){
  const overlay = document.getElementById('pinSetupOverlay');
  overlay.classList.remove('active');
  overlay.style.display = 'none';
  pinBuffer = '';
  pinFirst  = '';
  setupStep = 'set';
}

function setupPinPress(n){
  if(pinBuffer.length >= 4) return;
  pinBuffer += n;
  updatePinDots('sd', pinBuffer.length);
  if(pinBuffer.length === 4) setTimeout(handleSetupPin, 150);
}

function setupPinDelete(){
  pinBuffer = pinBuffer.slice(0, -1);
  updatePinDots('sd', pinBuffer.length);
  document.getElementById('pinSetupError').textContent = '';
}

function handleSetupPin(){
  if(setupStep === 'set'){
    pinFirst  = pinBuffer;
    pinBuffer = '';
    setupStep = 'confirm';
    document.getElementById('pinSetupTitle').textContent = 'Confirm PIN';
    document.getElementById('pinSetupSub').textContent   = 'Re-enter your PIN to confirm';
    document.getElementById('pinSetupIcon').textContent  = '✅';
    updatePinDots('sd', 0);
    document.getElementById('pinSetupError').textContent = '';
  } else {
    // Confirm step
    if(pinBuffer === pinFirst){
      // Save PIN
      localStorage.setItem('mma_pin', pinBuffer);
      closePinSetup();
      // Update settings UI
      const toggle     = document.getElementById('pinLockToggle');
      const changeRow  = document.getElementById('pinChangeRow');
      const removeRow  = document.getElementById('pinRemoveRow');
      if(toggle){ toggle.textContent = 'Active 🔒'; toggle.classList.add('active-toggle'); }
      if(changeRow) changeRow.style.display = '';
      if(removeRow) removeRow.style.display = '';
      // Show success flash
      const flash = document.createElement('div');
      flash.style.cssText='position:fixed;bottom:2rem;left:50%;transform:translateX(-50%);background:var(--accent2);color:#fff;border-radius:12px;padding:.65rem 1.5rem;font-weight:800;font-size:.88rem;z-index:9999;animation:menuFadeIn .3s ease';
      flash.textContent = '🔒 PIN Lock activated!';
      document.body.appendChild(flash);
      setTimeout(()=>flash.remove(), 2500);
    } else {
      // Mismatch
      document.getElementById('pinSetupError').textContent = '❌ PINs do not match. Try again.';
      for(let i=0;i<4;i++){
        const d=document.getElementById('sd'+i);
        if(d){ d.classList.add('shake'); setTimeout(()=>d.classList.remove('shake'),400); }
      }
      pinBuffer=''; pinFirst=''; setupStep='set';
      setTimeout(()=>{
        updatePinDots('sd',0);
        document.getElementById('pinSetupTitle').textContent = 'Set PIN Lock';
        document.getElementById('pinSetupSub').textContent   = 'Enter a new 4-digit PIN';
        document.getElementById('pinSetupIcon').textContent  = '🔐';
        document.getElementById('pinSetupError').textContent = '';
      },600);
    }
  }
}

function removePinLock(){
  if(!confirm('Remove PIN lock? Your app will no longer be protected.')) return;
  localStorage.removeItem('mma_pin');
  const toggle     = document.getElementById('pinLockToggle');
  const changeRow  = document.getElementById('pinChangeRow');
  const removeRow  = document.getElementById('pinRemoveRow');
  if(toggle){ toggle.textContent = 'Set PIN'; toggle.classList.remove('active-toggle'); }
  if(changeRow) changeRow.style.display = 'none';
  if(removeRow) removeRow.style.display = 'none';
  const flash = document.createElement('div');
  flash.style.cssText='position:fixed;bottom:2rem;left:50%;transform:translateX(-50%);background:#ef4444;color:#fff;border-radius:12px;padding:.65rem 1.5rem;font-weight:800;font-size:.88rem;z-index:9999;animation:menuFadeIn .3s ease';
  flash.textContent = '🔓 PIN Lock removed';
  document.body.appendChild(flash);
  setTimeout(()=>flash.remove(), 2000);
}

// Support keyboard number input on lock screen
document.addEventListener('keydown', e=>{
  const lockActive = document.getElementById('pinLockOverlay')?.classList.contains('active');
  const setupActive = document.getElementById('pinSetupOverlay')?.classList.contains('active');
  if(lockActive){
    if(e.key >= '0' && e.key <= '9') pinPress(parseInt(e.key));
    if(e.key === 'Backspace') pinDelete();
  }
  if(setupActive){
    if(e.key >= '0' && e.key <= '9') setupPinPress(parseInt(e.key));
    if(e.key === 'Backspace') setupPinDelete();
    if(e.key === 'Escape') closePinSetup();
  }
});

initPinLock();


// ===== INIT =====
renderList();
renderConcepts();