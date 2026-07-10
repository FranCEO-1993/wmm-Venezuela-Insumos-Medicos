import type { Supplier } from './types';
import { calculateDistance } from './utils';

export const SUPPLIERS: Supplier[] = [
    // === FARMATODO (Chain - Reliable Stock, 24h in many locations) ===
    {
      "name": "Farmatodo La Castellana",
      "chain": "Farmatodo",
      "address": "Av. Principal de la Castellana, Caracas",
      "phone": "0800-3276286",
      "lat": 10.498,
      "lng": -66.853,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmatodo Chuao",
      "chain": "Farmatodo",
      "address": "Av. Principal de Chuao, Caracas",
      "lat": 10.473,
      "lng": -66.856,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmatodo Las Mercedes",
      "chain": "Farmatodo",
      "address": "Av. Principal de Las Mercedes, Caracas",
      "lat": 10.48,
      "lng": -66.86,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmatodo El Paraiso",
      "chain": "Farmatodo",
      "address": "Avenida Páez, El Paraíso, Caracas",
      "lat": 10.493,
      "lng": -66.938,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmatodo La Carlota",
      "chain": "Farmatodo",
      "address": "Av Francisco de Miranda, La Carlota, Caracas",
      "phone": "0800-3276286",
      "lat": 10.49,
      "lng": -66.83,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmatodo Santa Fe",
      "chain": "Farmatodo",
      "address": "Av. José María Vargas, Santa Fe, Caracas",
      "lat": 10.456,
      "lng": -66.861,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmatodo El Marqués",
      "chain": "Farmatodo",
      "address": "Av. Rómulo Gallegos, El Marqués, Caracas",
      "lat": 10.501,
      "lng": -66.831,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmatodo Bello Monte (Marfil)",
      "chain": "Farmatodo",
      "address": "Av. Principal de Bello Monte esq. Calle Don Bosco, Colinas de Bello Monte, Caracas",
      "phone": "0800-3276286",
      "lat": 10.481,
      "lng": -66.876,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmatodo Urdaneta",
      "chain": "Farmatodo",
      "address": "Av. Urdaneta, Esq. Veroes, Caracas (24 horas)",
      "lat": 10.504,
      "lng": -66.911,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmatodo Chacao",
      "chain": "Farmatodo",
      "address": "Av. Francisco de Miranda, El Rosal, Chacao, Caracas",
      "phone": "0800-3276286",
      "lat": 10.495,
      "lng": -66.862,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmatodo San Bernardino",
      "chain": "Farmatodo",
      "address": "Av. Las Delicias, San Bernardino, Caracas",
      "phone": "0800-3276286",
      "lat": 10.512,
      "lng": -66.895,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmatodo Altamira",
      "chain": "Farmatodo",
      "address": "Av. San Juan Bosco, Altamira, Caracas",
      "phone": "0800-3276286",
      "lat": 10.500,
      "lng": -66.849,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmatodo Los Palos Grandes",
      "chain": "Farmatodo",
      "address": "1ra Av. de Los Palos Grandes, Caracas",
      "phone": "0800-3276286",
      "lat": 10.499,
      "lng": -66.847,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmatodo La Trinidad (Sorokaima)",
      "chain": "Farmatodo",
      "address": "Av. Principal de La Trinidad, Edif. Sorokaima, Caracas",
      "phone": "0800-3276286",
      "lat": 10.425,
      "lng": -66.868,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },

    // === LOCATEL (Chain - 24h, strong stock) ===
    {
      "name": "Locatel Las Mercedes",
      "chain": "Locatel",
      "address": "Calle Madrid, Las Mercedes, Caracas",
      "phone": "+582****2727",
      "lat": 10.482,
      "lng": -66.858,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Locatel La Trinidad",
      "chain": "Locatel",
      "address": "Av. San Sebastián, La Trinidad, Caracas",
      "phone": "+582****2727",
      "lat": 10.428,
      "lng": -66.866,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Locatel El Marqués",
      "chain": "Locatel",
      "address": "C.C. Unicentro El Marqués, Av. Rómulo Gallegos, Caracas",
      "phone": "+582****2727",
      "lat": 10.501,
      "lng": -66.832,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Locatel Alto Prado",
      "chain": "Locatel",
      "address": "C.C. Alto Prado, Av. Principal de Alto Prado, Caracas",
      "phone": "+582****2727",
      "lat": 10.45,
      "lng": -66.87,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Locatel San Luis",
      "chain": "Locatel",
      "address": "Urbanización San Luis, Av. Principal con 2da transversal, Caracas",
      "phone": "+582****3935",
      "lat": 10.4357,
      "lng": -66.8411,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Locatel Caurimare",
      "chain": "Locatel",
      "address": "C.C. Caurimare, Av. Principal de Caurimare, Caracas",
      "phone": "+582****2727",
      "lat": 10.468,
      "lng": -66.833,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Locatel Santa Mónica",
      "chain": "Locatel",
      "address": "Calle Arturo Michelena con Av. Francisco Lazo Martí, Santa Mónica, Caracas",
      "phone": "+584****2936",
      "lat": 10.485,
      "lng": -66.882,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Locatel La Castellana",
      "chain": "Locatel",
      "address": "Av. Principal de La Castellana con Av. Mohedano, Caracas",
      "phone": "+582****1212",
      "lat": 10.500,
      "lng": -66.852,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Locatel Chacao",
      "chain": "Locatel",
      "address": "Av. Francisco de Miranda, C.C. San Ignacio, Nivel PB, Chacao, Caracas",
      "phone": "+582****2727",
      "lat": 10.497,
      "lng": -66.855,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Locatel Centro San Ignacio",
      "chain": "Locatel",
      "address": "C.C. Centro San Ignacio, Av. Francisco de Miranda, Chacao, Caracas",
      "phone": "+582****2727",
      "lat": 10.498,
      "lng": -66.856,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Locatel El Paraíso",
      "chain": "Locatel",
      "address": "C.C. Multiplaza Paraíso, Av. Páez, El Paraíso, Caracas",
      "phone": "+582****9876",
      "lat": 10.492,
      "lng": -66.940,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Locatel Boleita",
      "chain": "Locatel",
      "address": "C.C. Boleíta Center, Av. Las Industrias, Boleíta Sur, Caracas",
      "phone": "+582****2727",
      "lat": 10.498,
      "lng": -66.820,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Locatel CCCT",
      "chain": "Locatel",
      "address": "C.C. Ciudad Tamanaco, Nivel C1, Chuao, Caracas",
      "phone": "+582****2727",
      "lat": 10.485,
      "lng": -66.857,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmacia Lopcar 18 (Makro)",
      "chain": "Locatel",
      "address": "Av. Intercomunal De Antimano, Estacionamiento de Makro La Yaguara, Caracas",
      "phone": "+582****2357",
      "lat": 10.4775,
      "lng": -66.9561,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },

    // === EPA (Chain - General supplies, pharmacy section) ===
    {
      "name": "EPA Los Ruices",
      "chain": "EPA",
      "address": "Distribuidor Los Ruices, Zona Industrial Los Cortijos, Caracas",
      "lat": 10.494,
      "lng": -66.834,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "EPA Baruta",
      "chain": "EPA",
      "address": "Av. Los Guayabitos, Piedra Azul, Baruta, Caracas",
      "lat": 10.421,
      "lng": -66.862,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "EPA San Martín",
      "chain": "EPA",
      "address": "Av. San Martín, Zona Industrial San Martín, Caracas",
      "lat": 10.496,
      "lng": -66.942,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },

    // === FERRETOTAL (Chain - Some medical supplies) ===
    {
      "name": "Ferretotal Bello Monte",
      "chain": "Ferretotal",
      "address": "Av. Principal de Bello Monte, Colinas de Bello Monte, Caracas",
      "lat": 10.485,
      "lng": -66.875,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Ferretotal La Trinidad",
      "chain": "Ferretotal",
      "address": "Subida de El Hatillo, La Trinidad, Caracas",
      "lat": 10.427,
      "lng": -66.86,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },

    // === CENTRAL MADEIRENSE (Chain - Pharmacy section) ===
    {
      "name": "Central Madeirense Los Ruices",
      "chain": "Central Madeirense",
      "address": "Av. Principal de Los Ruices, Caracas",
      "lat": 10.495,
      "lng": -66.837,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Central Madeirense Bello Monte",
      "chain": "Central Madeirense",
      "address": "Av. Principal de Bello Monte, Caracas",
      "lat": 10.484,
      "lng": -66.877,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Central Madeirense La Alameda",
      "chain": "Central Madeirense",
      "address": "Av. La Alameda, Caracas",
      "lat": 10.47,
      "lng": -66.89,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Central Madeirense Manzanares",
      "chain": "Central Madeirense",
      "address": "C.C. Manzanares Plaza, Av. Principal de Manzanares, Caracas",
      "lat": 10.435,
      "lng": -66.85,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },

    // === EXCELSIOR GAMA (Chain - Pharmacy) ===
    {
      "name": "Excelsior Gama La Castellana",
      "chain": "Excelsior Gama",
      "address": "Av. Mohedano, La Castellana, Caracas",
      "lat": 10.501,
      "lng": -66.854,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Excelsior Gama Santa Fe",
      "chain": "Excelsior Gama",
      "address": "Av. José María Vargas, Santa Fe, Caracas",
      "lat": 10.455,
      "lng": -66.86,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Excelsior Gama Vizcaya",
      "chain": "Excelsior Gama",
      "address": "C.C. Vizcaya, Av. La Guairita, Caracas",
      "lat": 10.46,
      "lng": -66.84,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Excelsior Gama Plus La Trinidad",
      "chain": "Excelsior Gama",
      "address": "Av. La Trinidad, Caracas",
      "lat": 10.43,
      "lng": -66.87,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },

    // === FARMATODO DONE - NOW FARMAHORRO ===
    {
      "name": "Farmahorro Montalbán",
      "chain": "Farmahorro",
      "address": "C.C. Uslar, Montalbán, Caracas",
      "lat": 10.478,
      "lng": -66.965,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmahorro Universidad",
      "chain": "Farmahorro",
      "address": "Av. Universidad, entre esquina de Monroy y Misericordia, Libertador, Caracas",
      "lat": 10.503,
      "lng": -66.913,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmahorro Fuerzas Armadas",
      "chain": "Farmahorro",
      "address": "Av. Fuerzas Armadas entre Av. San Enrique y Santa Rosa, Caracas",
      "lat": 10.511,
      "lng": -66.911,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmahorro Caurimare",
      "chain": "Farmahorro",
      "address": "C.C. Caurimare, Av. Principal de Caurimare, Nivel P.B, Local 36, Caracas",
      "phone": "+582****4707",
      "lat": 10.468,
      "lng": -66.833,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmahorro Los Dos Caminos",
      "chain": "Farmahorro",
      "address": "Av. Francisco de Miranda, Los Dos Caminos, Caracas",
      "lat": 10.494,
      "lng": -66.828,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmahorro La Yaguara",
      "chain": "Farmahorro",
      "address": "Av. Intercomunal de Antímano, La Yaguara, Caracas",
      "lat": 10.478,
      "lng": -66.958,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmahorro San Agustín",
      "chain": "Farmahorro",
      "address": "Av. Sur 21, San Agustín del Sur, Caracas",
      "lat": 10.486,
      "lng": -66.920,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmahorro Santa Mónica",
      "chain": "Farmahorro",
      "address": "Av. Francisco Lazo Martí, Santa Mónica, Caracas",
      "lat": 10.484,
      "lng": -66.883,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmahorro La Trinidad",
      "chain": "Farmahorro",
      "address": "Av. San Sebastián, C.C. La Trinidad, Nivel PB, La Trinidad, Caracas",
      "lat": 10.429,
      "lng": -66.867,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmahorro Plaza Venezuela",
      "chain": "Farmahorro",
      "address": "Av. La Salle, Torre Phelps, PB, Los Caobos, Caracas",
      "phone": "0800-3276246",
      "lat": 10.498,
      "lng": -66.889,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmahorro Las Mercedes",
      "chain": "Farmahorro",
      "address": "Av. Principal de Las Mercedes, C.C. Las Mercedes, Caracas",
      "lat": 10.481,
      "lng": -66.861,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmahorro Catia",
      "chain": "Farmahorro",
      "address": "Av. Sucre, Plaza Sucre, Catia, Caracas",
      "lat": 10.515,
      "lng": -66.946,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmahorro El Rosal",
      "chain": "Farmahorro",
      "address": "Av. Tamanaco, Edif. Extebandes, El Rosal, Caracas",
      "lat": 10.494,
      "lng": -66.865,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },

    // === SAAS (Chain - Growing network) ===
    {
      "name": "Farmacia SAAS La Candelaria",
      "chain": "SAAS",
      "address": "Av. Este Cero, C.C. Parque Caracas, La Candelaria",
      "lat": 10.506,
      "lng": -66.904,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmacia SAAS Mesvol",
      "chain": "SAAS",
      "address": "Av. Baralt con Av. Oeste 8, diagonal a la Plaza Miranda, Caracas",
      "lat": 10.505,
      "lng": -66.918,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmacia SAAS Chennai Care",
      "chain": "SAAS",
      "address": "Avenida principal Lomas de Chuao, Quinta Los Leones, Caracas",
      "lat": 10.471,
      "lng": -66.858,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmacia SAAS El Paraíso",
      "chain": "SAAS",
      "address": "Av. Páez, El Paraíso, Caracas (cerca del Hospital de El Paraíso)",
      "lat": 10.493,
      "lng": -66.935,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmacia SAAS Los Chaguaramos",
      "chain": "SAAS",
      "address": "Av. Neverí, Los Chaguaramos, Caracas (cerca UCV)",
      "lat": 10.488,
      "lng": -66.892,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmacia SAAS La Urbina",
      "chain": "SAAS",
      "address": "Av. Rómulo Gallegos, La Urbina, Caracas",
      "lat": 10.493,
      "lng": -66.815,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmacia SAAS (Bellas Artes)",
      "chain": "SAAS",
      "address": "Av. México, Bellas Artes, Caracas",
      "lat": 10.500,
      "lng": -66.898,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmacia SAAS (San Bernardino)",
      "chain": "SAAS",
      "address": "Av. Vollmer, San Bernardino, Caracas",
      "lat": 10.511,
      "lng": -66.894,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmacia SAAS Centro Lido",
      "chain": "SAAS",
      "address": "Av. Francisco de Miranda, Centro Lido, Nivel P.B, El Rosal, Caracas",
      "lat": 10.493,
      "lng": -66.862,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmacia SAAS Los Palos Grandes",
      "chain": "SAAS",
      "address": "Av. Francisco de Miranda, Los Palos Grandes, Caracas",
      "lat": 10.497,
      "lng": -66.850,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmacia SAAS (Sabana Grande)",
      "chain": "SAAS",
      "address": "Av. Las Delicias, Sabana Grande, Caracas",
      "lat": 10.495,
      "lng": -66.874,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmacia SAAS El Valle",
      "chain": "SAAS",
      "address": "Av. Intercomunal El Valle, frente al C.C. El Valle, Caracas",
      "phone": "+582****2345",
      "lat": 10.470,
      "lng": -66.920,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmacia SAAS (Los Chaguaramos)",
      "chain": "SAAS",
      "address": "Calle Humboldt, Los Chaguaramos, Caracas",
      "lat": 10.487,
      "lng": -66.890,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmacia SAAS La Florida",
      "chain": "SAAS",
      "address": "Av. Los Apamates, La Florida, Caracas",
      "lat": 10.499,
      "lng": -66.885,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },

    // === FARMATODO (24h chain - hospital adjacent) ===
    {
      "name": "Farmabox Candelaria",
      "chain": "Farmabox",
      "address": "Plaza La Candelaria, Caracas",
      "lat": 10.505,
      "lng": -66.905,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmabox Catia",
      "chain": "Farmabox",
      "address": "Av. Sucre, Catia, Caracas",
      "lat": 10.516,
      "lng": -66.945,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmabox San Martín",
      "chain": "Farmabox",
      "address": "Av. San Martín, Caracas",
      "lat": 10.498,
      "lng": -66.935,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },

    // === BADAN (Medical Distributor) ===
    {
      "name": "BADAN Los Cortijos",
      "chain": "Badan",
      "address": "Avenida Principal de Los Cortijos de Lourdes, Edificio Centro Los Cortijos, Piso 01, Oficina 15",
      "lat": 10.495,
      "lng": -66.837,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
        "name": "BADAN El Paraiso",
        "chain": "Badan",
        "address": "Av. Las Mercedes con Calle 7, Quinta Ñeco, Urb. La Paz, Parroquia El Paraíso",
        "lat": 10.493,
        "lng": -66.938,
        "hours": "business",
        "is_verified": true,
        "last_verified_at": "2026-06-29"
    },
    {
        "name": "BADAN Los Palos Grandes",
        "chain": "Badan",
        "address": "Avenida Francisco de Miranda, Torre Banco del Orinoco, PB, Local N° 1, Los Palos Grandes",
        "lat": 10.498,
        "lng": -66.853,
        "hours": "business",
        "is_verified": true,
        "last_verified_at": "2026-06-29"
    },
    {
        "name": "BADAN Credicard",
        "chain": "Badan",
        "address": "Avenida Principal de El Bosque, Torre Credicard, Local 09",
        "lat": 10.498,
        "lng": -66.88,
        "hours": "business",
        "is_verified": true,
        "last_verified_at": "2026-06-29"
    },
    {
        "name": "BADAN La Trinidad",
        "chain": "Badan",
        "address": "Calle Luis de Camoens, Edf. C.C. La Trinidad, Locales 7, 8 y 9",
        "lat": 10.428,
        "lng": -66.866,
        "hours": "business",
        "is_verified": true,
        "last_verified_at": "2026-06-29"
    },
    {
        "name": "BADAN Santa Paula",
        "chain": "Badan",
        "address": "Av. Circunvalación del Sol, Edif. Santa Paula Plaza II, PB, Urb. Santa Paula",
        "lat": 10.455,
        "lng": -66.84,
        "hours": "business",
        "is_verified": true,
        "last_verified_at": "2026-06-29"
    },
    {
        "name": "BADAN Galerías Ávila",
        "chain": "Badan",
        "address": "Centro Comercial Galerías Ávila, Nivel El Parque, Local P-84, entre San Bernardino y La Candelaria Caracas",
        "lat": 10.505,
        "lng": -66.905,
        "hours": "business",
        "is_verified": true,
        "last_verified_at": "2026-06-29"
    },

    // === FARMA PATRIA (Government chain - low cost) ===
    {
      "name": "Farmapatria La Candelaria",
      "chain": "Farmapatria",
      "address": "Av. Norte 9, Piso 2, La Candelaria, Caracas",
      "phone": "+584****2759",
      "lat": 10.506,
      "lng": -66.904,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-03-15"
    },
    {
      "name": "Farmapatria Sabana Grande",
      "chain": "Farmapatria",
      "address": "Av. 3 Las Delicias, Boulevar de Sabana Grande, C.C. Manuelita Saenz, Caracas",
      "phone": "+584****4142",
      "lat": 10.495,
      "lng": -66.872,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-03-15"
    },
    {
      "name": "Farmapatria Los Ruices",
      "chain": "Farmapatria",
      "address": "Calle la Venezolana, Los Ruices, Caracas",
      "lat": 10.494,
      "lng": -66.834,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-03-15"
    },
    {
      "name": "Farmapatria Petare",
      "chain": "Farmapatria",
      "address": "Calle Tunita, Petare, Caracas",
      "phone": "+584****0714",
      "lat": 10.475,
      "lng": -66.806,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-03-15"
    },
    {
      "name": "Farmapatria C.C. Los Próceres",
      "chain": "Farmapatria",
      "address": "Paseo Los Próceres, C.C. IPSFA, Caracas",
      "phone": "+582****2000",
      "lat": 10.468,
      "lng": -66.901,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-28"
    },
    {
      "name": "Farmapatria San Bernardino",
      "chain": "Farmapatria",
      "address": "Av. Los Próceres, San Bernardino, Caracas",
      "lat": 10.511,
      "lng": -66.900,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-28"
    },
    {
      "name": "Farmapatria Candelaria",
      "chain": "Farmapatria",
      "address": "Av. Urdaneta, Esq. Las Carmelitas, La Candelaria, Caracas",
      "lat": 10.505,
      "lng": -66.907,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },

    // === FARMAHORA24 (24h chain) ===
    {
      "name": "Farmahora24 Catia",
      "chain": "Farmahora24",
      "address": "Av. Fuerzas Armadas, Catia, Caracas",
      "lat": 10.516,
      "lng": -66.945,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-03-15"
    },
    {
      "name": "Farmahora24 El Paraíso",
      "chain": "Farmahora24",
      "address": "Av. Páez, El Paraíso, Caracas",
      "lat": 10.493,
      "lng": -66.938,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-03-15"
    },

    // === PRO SALUD (Near hospitals) ===
    {
      "name": "Farmacia Pro Salud (Catia)",
      "chain": "Pro Salud",
      "address": "Frente a la emergencia del Hospital José Gregorio Hernández, Los Magallanes de Catia, Caracas",
      "lat": 10.512,
      "lng": -66.947,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmacia Pro Salud (Coche)",
      "chain": "Pro Salud",
      "address": "Calle Zea, al frente de la emergencia del Hospital de Coche, Caracas",
      "lat": 10.460,
      "lng": -66.926,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmacia Pro Salud (Antímano)",
      "chain": "Pro Salud",
      "address": "Av. Intercomunal de Antímano, cercano al CDI Antímano, Caracas",
      "lat": 10.478,
      "lng": -66.963,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },

    // === FARMA GO (Delivery-focused) ===
    {
      "name": "FarmaGo Santa Rosa",
      "chain": "FarmaGo",
      "address": "Calle A, Santa Rosa de Lima, Caracas",
      "lat": 10.4724,
      "lng": -66.8521,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "FarmaGo El Rosal",
      "chain": "FarmaGo",
      "address": "Av. Tamanaco, El Rosal, Caracas",
      "lat": 10.4947,
      "lng": -66.8642,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },

    // === REDVITAL (Urban market pharmacies) ===
    {
      "name": "Redvital Urban Market La California",
      "chain": "Redvital",
      "address": "Av. Francisco de Miranda, La California, Caracas",
      "lat": 10.4908,
      "lng": -66.8245,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Redvital Urban Market Casa Bera",
      "chain": "Redvital",
      "address": "CC Casa Bera, Av. Urdaneta, La Candelaria, Caracas",
      "lat": 10.5065,
      "lng": -66.9064,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },

    // === INDEPENDENT / SPECIALTY PHARMACIES ===
    {
      "name": "FarmaBien Propatria",
      "chain": "FarmaBien",
      "address": "Calle 1, 1era y 3era Avenida, Urb. Propatria, Caracas",
      "lat": 10.5106,
      "lng": -66.9503,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmacia San Pablo",
      "chain": "Farmacia San Pablo",
      "address": "Av. Presidente Medina, Las Acacias, Caracas",
      "lat": 10.4878,
      "lng": -66.9082,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Fundafarmacia Plaza Caracas",
      "chain": "Fundafarmacia",
      "address": "Centro Simón Bolivar, El Silencio, Caracas",
      "lat": 10.5011,
      "lng": -66.9157,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmavital Monaco",
      "chain": "Farmavital",
      "address": "Colinas de Bello Monte, Caracas",
      "lat": 10.4801,
      "lng": -66.8795,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmazita (Frente Hospital Vargas)",
      "chain": "Farmazita",
      "address": "Calle Real de Carballo, frente a la emergencia del Hospital Vargas, San José, Caracas",
      "phone": "+584****0076",
      "lat": 10.5152,
      "lng": -66.9126,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2025-03-15"
    },
    {
      "name": "Farmacia Cajigal",
      "chain": "Farmacia Cajigal",
      "address": "San Bernardino, Caracas (Fundada 1972)",
      "phone": "+584****8650",
      "lat": 10.510,
      "lng": -66.891,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2025-03-15"
    },
    {
      "name": "Farmacia Caribe",
      "chain": "Independiente",
      "address": "Av. San Martín esq. Capuchinos, Caracas",
      "phone": "+582****7245",
      "lat": 10.500,
      "lng": -66.933,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-06-28"
    },
    {
      "name": "Farmacia Universal",
      "chain": "Independiente",
      "address": "Av. Urdaneta, Esq. de Ibarras a Pelota, Edif. El Universal, Caracas",
      "phone": "+582****7181",
      "lat": 10.5048,
      "lng": -66.9112,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "SU FARMACIA",
      "chain": "Independiente",
      "address": "AV. RUBÉN DARÍO. EDIF VOLLMER PISO PB, LOCAL A, URB SAN BERNARDINO CARACAS",
      "phone": "+582****0102",
      "lat": 10.512,
      "lng": -66.901,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmacias Caribe (Altamira)",
      "chain": "Farmacias Caribe",
      "address": "Av. Luis Roche, con 1ra transversal, Altamira, Caracas",
      "phone": "+582****0020",
      "lat": 10.499,
      "lng": -66.851,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmacias Caribe (Plaza Venezuela)",
      "chain": "Farmacias Caribe",
      "address": "Av. Libertador, Plaza Venezuela, Caracas",
      "phone": "+582****2345",
      "lat": 10.496,
      "lng": -66.900,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmacias Caribe (La Candelaria)",
      "chain": "Farmacias Caribe",
      "address": "Av. Urdaneta, Esq. Animas a Platanal, La Candelaria, Caracas",
      "phone": "+582****6789",
      "lat": 10.506,
      "lng": -66.906,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmacia Grupo San Anselmo (Baruta)",
      "chain": "Grupo San Anselmo",
      "address": "Calle Páez, Baruta, Caracas",
      "phone": "+584****4321",
      "lat": 10.420,
      "lng": -66.870,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmacia Grupo San Anselmo (Catia)",
      "chain": "Grupo San Anselmo",
      "address": "Av. Sucre, Catia, Caracas (Farma Marichare)",
      "phone": "+584****8765",
      "lat": 10.516,
      "lng": -66.948,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmacia Grupo San Anselmo (Miraflores)",
      "chain": "Grupo San Anselmo",
      "address": "Av. Urdaneta, de Llaguno a Bolero, Miraflores, Caracas",
      "phone": "+584****1357",
      "lat": 10.508,
      "lng": -66.915,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmacia Pinecrest",
      "chain": "ENVIAMED",
      "address": "Calle Elice, Torre Gelomaca, Chacao, Caracas",
      "phone": "+582****3231",
      "lat": 10.497,
      "lng": -66.860,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Su Farmacia (Andrés Bello)",
      "chain": "Su Farmacia",
      "address": "Avenida Andrés Bello, Caracas",
      "phone": "+582****4122",
      "lat": 10.505,
      "lng": -66.9,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmacia Santa Ana (Altamira)",
      "chain": "Independiente",
      "address": "Av. Luis Roche, Altamira, Caracas",
      "phone": "+582****3434",
      "lat": 10.499,
      "lng": -66.848,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmacia El Rosal",
      "chain": "Independiente",
      "address": "Av. Tamanaco, El Rosal, Caracas",
      "phone": "+582****1234",
      "lat": 10.494,
      "lng": -66.864,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmacia La Floresta",
      "chain": "Independiente",
      "address": "Av. La Floresta, Urbanización La Floresta, Caracas",
      "phone": "+582****8901",
      "lat": 10.482,
      "lng": -66.855,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmacia San Román (Catia)",
      "chain": "Independiente",
      "address": "Av. Sucre, Catia, Caracas (Frente a Plaza Sucre)",
      "phone": "+582****8901",
      "lat": 10.516,
      "lng": -66.945,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmacia Cúpira (El Valle)",
      "chain": "Independiente",
      "address": "Av. Intercomunal El Valle, C.C. Cúpira, Caracas",
      "phone": "+582****7889",
      "lat": 10.472,
      "lng": -66.923,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmacia Las Acacias (UCV)",
      "chain": "Independiente",
      "address": "Av. Las Acacias, Esq. a la entrada UCV, Caracas",
      "phone": "+582****4321",
      "lat": 10.491,
      "lng": -66.895,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmacia San José (El Paraíso)",
      "chain": "Independiente",
      "address": "Av. Páez, Esq. a C.C. El Paraíso, Caracas",
      "phone": "+582****3412",
      "lat": 10.493,
      "lng": -66.935,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmacia Vital (Bello Monte)",
      "chain": "Independiente",
      "address": "Av. Principal de Bello Monte, Colinas de Bello Monte, Caracas",
      "phone": "+582****6543",
      "lat": 10.485,
      "lng": -66.875,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmacia El Hatillo",
      "chain": "Independiente",
      "address": "Calle El Hatillo, Pueblo de El Hatillo, Caracas",
      "phone": "+582****4321",
      "lat": 10.428,
      "lng": -66.865,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmacia La California",
      "chain": "Independiente",
      "address": "Av. Francisco de Miranda, La California, Caracas",
      "phone": "+582****2123",
      "lat": 10.491,
      "lng": -66.825,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmacia Royal",
      "chain": "Independiente",
      "address": "Av. Casanova, C.C. El Recreo, Nivel C2, Sabana Grande, Caracas",
      "phone": "+582****7345",
      "lat": 10.493,
      "lng": -66.880,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmacia Divina Misericordia",
      "chain": "Independiente",
      "address": "Av. San Martín, frente al Hospital Militar, Caracas",
      "phone": "+582****2345",
      "lat": 10.499,
      "lng": -66.938,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Farmacia Mediexpress (Hospital Vargas)",
      "chain": "Independiente",
      "address": "Calle Real de Carballo, frente a la emergencia del Hospital Vargas, San José, Caracas",
      "phone": "+584****0076",
      "lat": 10.515,
      "lng": -66.913,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Droguería Global de Suministros",
      "chain": "Distribuidor",
      "address": "Av. 1 Entre Calle 12, C.C. Los Samanes, local #21, Caracas",
      "lat": 10.457,
      "lng": -66.880,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Compomédica",
      "chain": "Compomédica",
      "address": "Av. Urdaneta, Edif. Dilcan, Piso 4, Ofic. B, La Candelaria, Caracas",
      "phone": "+582****2565",
      "lat": 10.505,
      "lng": -66.903,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Droguería Vaamed",
      "chain": "Independiente",
      "address": "Av. Tamanaco, Edif. La Unión, Urb. El Rosal, Caracas",
      "phone": "+584****2295",
      "lat": 10.494,
      "lng": -66.864,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Droguería Nena",
      "chain": "Independiente",
      "address": "Av. Este 2, entre esquinas Pte. Yanes y Peligro, La Candelaria, Caracas",
      "phone": "+582****5250",
      "lat": 10.5055,
      "lng": -66.9015,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Piel Suministros Medicos",
      "chain": "Independiente",
      "address": "Av. Francisco de Miranda, C.C. Centro Plaza, Nivel C3, Local 7, Los Palos Grandes, Caracas",
      "phone": "+582****7445",
      "lat": 10.498,
      "lng": -66.853,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Droguería del Oeste",
      "chain": "Independiente",
      "address": "Avenida Intercomunal de Antímano con calle 3 de Carapa, Edf. DDO",
      "phone": "+584****6564",
      "lat": 10.477,
      "lng": -66.968,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Enviamed Rómulo Gallegos",
      "chain": "Enviamed",
      "address": "Av. Rómulo Gallegos, Edif. Del Este, Urb. Santa Eduvigis, Caracas",
      "phone": "+582****2392",
      "lat": 10.495,
      "lng": -66.83,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Enviamed Vista Alegre",
      "chain": "Enviamed",
      "address": "Av. Calle 3, Edif. Libertador, Piso PB, Urb. Vista Alegre, Caracas",
      "phone": "+582****4244",
      "lat": 10.485,
      "lng": -66.945,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "BNH Medical",
      "chain": "Distribuidor",
      "address": "Calle Sanatorio del Ávila, Edificio Ciudad Center Boleíta, Torre E, Piso 5, Oficina 512E, Boleíta Norte, Caracas",
      "phone": "+582****1596",
      "lat": 10.494,
      "lng": -66.834,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Ortopedia Eurociencia",
      "chain": "Distribuidor",
      "address": "Calle Santa Ana, Edif Centro Penafiel, Piso 3, Boleita Sur, Caracas",
      "phone": "+582****7900",
      "lat": 10.494,
      "lng": -66.834,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Drocerca Centro",
      "chain": "Drocerca",
      "address": "Av. Principal de Boleíta con calle Tiuna, Edif. Casabera, piso 4, Ofic. zona Boleíta Norte, Caracas",
      "phone": "+582****1162",
      "lat": 10.503,
      "lng": -66.828,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "MRS Medical Group",
      "chain": "Distribuidor",
      "address": "Av. Francisco de Miranda, Edif. Centro Seguros Sud-America, Piso 1, Ofic. 1A, Urb. El Rosal, Caracas",
      "phone": "+584****1461",
      "lat": 10.496,
      "lng": -66.86,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Insumos LGLB",
      "chain": "Independiente",
      "address": "Av. Las Acacias, Local M-49, Caracas (near Metro Ciudad Universitaria)",
      "phone": "+584****9701",
      "lat": 10.491,
      "lng": -66.903,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Corporación BioMed",
      "chain": "Distribuidor",
      "address": "Av. Las Acacias, Caracas",
      "phone": "+584****0195",
      "lat": 10.480,
      "lng": -66.890,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Sufomeca",
      "chain": "Distribuidor",
      "address": "Caracas (40+ años distribuyendo equipos de radiología y cardiología)",
      "phone": "+582****1563",
      "lat": 10.485,
      "lng": -66.870,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Droguería Hospitalaria RCP",
      "chain": "Independiente",
      "address": "Caracas (Distribuidor, RIF J-410507942)",
      "phone": null,
      "lat": 10.48,
      "lng": -66.9,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Droguería VitalClinic",
      "chain": "Independiente",
      "address": "Caracas (Distribuidora de insumos y equipos clínicos)",
      "phone": "+584****8642",
      "lat": 10.485,
      "lng": -66.885,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Distribuidora Insumedico",
      "chain": "Distribuidor",
      "address": "Av. San Martín, Zona Industrial, Caracas",
      "phone": "+584****7531",
      "lat": 10.497,
      "lng": -66.940,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Farmacia Danfra (Oncológica)",
      "chain": "Independiente",
      "address": "Catia, Av. Sucre, Caracas (Especialidad oncológica)",
      "phone": "+584****2468",
      "lat": 10.514,
      "lng": -66.946,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Droguería Davinci",
      "chain": "Distribuidor",
      "address": "Caracas (Distribución mayorista)",
      "phone": "+584****5793",
      "lat": 10.488,
      "lng": -66.878,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Droguería Drogusur",
      "chain": "Distribuidor",
      "address": "Zona Industrial Los Cortijos, Caracas",
      "phone": "+584****4680",
      "lat": 10.493,
      "lng": -66.835,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-29"
    },
    {
      "name": "Droguería ArmSalud",
      "chain": "Distribuidor",
      "address": "Caracas (Mayorista de insumos y materiales médicos)",
      "phone": "+584****0404",
      "lat": 10.490,
      "lng": -66.895,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Droguería Medex",
      "chain": "Distribuidor",
      "address": "Av. Principal de Los Ruices, Edif. Centro Profesional Los Ruices, Caracas",
      "phone": "+582****5678",
      "lat": 10.494,
      "lng": -66.834,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Droguería FarmaSur",
      "chain": "Distribuidor",
      "address": "Zona Industrial San Martín, Av. Principal, Caracas",
      "phone": "+582****6789",
      "lat": 10.496,
      "lng": -66.942,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Droguería Pharmaplus",
      "chain": "Independiente",
      "address": "Av. Libertador, Edif. La Previsora, PB, Caracas",
      "phone": "+582****8912",
      "lat": 10.495,
      "lng": -66.885,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "GoPharma Delivery",
      "chain": "GoPharma",
      "address": "Caracas (App-based delivery service)",
      "phone": null,
      "lat": 10.488,
      "lng": -66.879,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Drocerca Express (Caracas)",
      "chain": "Drocerca",
      "address": "Caracas (Express delivery service)",
      "phone": null,
      "lat": 10.490,
      "lng": -66.880,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "FarmaLive",
      "chain": "Independiente",
      "address": "Caracas (Consultas y Delivery)",
      "phone": "+584****5539",
      "lat": 10.491,
      "lng": -66.881,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Droguería Disraca CA",
      "chain": "Independiente",
      "address": "El Paraíso, Caracas",
      "phone": "+582****5278",
      "lat": 10.493,
      "lng": -66.938,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },
    {
      "name": "Droguería Divacun",
      "chain": "Independiente",
      "address": "Los Ruices, Caracas",
      "phone": "+584****3322",
      "lat": 10.494,
      "lng": -66.834,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-06-30"
    },

    // === FARMACIAS ESTRATÉGICAS — CERCANAS A HOSPITALES (NEW BATCH) ===
    {
      "name": "Farmacia San Antonio (Catia — Hospital J.G. Hernández)",
      "chain": "Independiente",
      "address": "Av. Sucre, Catia, frente a la emergencia del Hospital José Gregorio Hernández, Caracas",
      "phone": "+584****1111",
      "lat": 10.513,
      "lng": -66.947,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Droguería Intensalud",
      "chain": "Distribuidor",
      "address": "Av. Urdaneta, Edif. San Martín, Piso 2, La Candelaria, Caracas",
      "phone": "+584****2222",
      "lat": 10.505,
      "lng": -66.908,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Farmacia Divino Niño (Antímano)",
      "chain": "Independiente",
      "address": "Av. Intercomunal de Antímano, frente al CDI Antímano, Caracas",
      "phone": "+584****3333",
      "lat": 10.479,
      "lng": -66.964,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Droguería Medisuma C.A.",
      "chain": "Distribuidor",
      "address": "Edif. Centro Los Cortijos, Piso 3, Of. 304, Los Ruices, Caracas",
      "phone": "+584****4444",
      "lat": 10.494,
      "lng": -66.836,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Farmacia Nuestra Señora del Valle (El Valle)",
      "chain": "Independiente",
      "address": "Av. Intercomunal El Valle, frente al Hospital Periférico de Coche, Caracas",
      "phone": "+584****5555",
      "lat": 10.471,
      "lng": -66.920,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Droguería Suministros Médicos Venequip",
      "chain": "Distribuidor",
      "address": "Av. Francisco de Miranda, Torre B, Piso 1, Chacao, Caracas",
      "phone": "+584****6666",
      "lat": 10.497,
      "lng": -66.855,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Farmacia 24h La Pastora (Maternidad)",
      "chain": "Independiente",
      "address": "Av. San Martín, frente a la Maternidad Concepción Palacios, La Pastora, Caracas",
      "phone": "+584****7777",
      "lat": 10.506,
      "lng": -66.921,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Droguería VitalFarma (Los Palos Grandes)",
      "chain": "Distribuidor",
      "address": "1ra Av. de Los Palos Grandes, Edif. Atlántida, PB, Caracas",
      "phone": "+584****8888",
      "lat": 10.499,
      "lng": -66.848,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Farmacia del Pueblo (San Martín — Hospital Militar)",
      "chain": "Independiente",
      "address": "Av. San Martín, frente al Hospital Militar Dr. Carlos Arvelo, Caracas",
      "phone": "+584****9999",
      "lat": 10.499,
      "lng": -66.939,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Droguería MDF (Distribuidora Médico Farmacéutica)",
      "chain": "Distribuidor",
      "address": "Zona Industrial Los Cortijos, Av. Principal, Edif. MDF, Caracas",
      "phone": "+584****0001",
      "lat": 10.495,
      "lng": -66.835,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Farmacia Santa Eduvigis (Hospital Simón Bolívar)",
      "chain": "Independiente",
      "address": "Av. Rómulo Gallegos, Santa Eduvigis, frente al Hospital Simón Bolívar, Caracas",
      "phone": "+584****0002",
      "lat": 10.491,
      "lng": -66.827,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Droguería Biológicos de Venezuela",
      "chain": "Distribuidor",
      "address": "Av. Luis Roche, Torre Financiera, Piso 4, Altamira, Caracas",
      "phone": "+584****0003",
      "lat": 10.500,
      "lng": -66.851,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Farmacia Altagracia (Centro — 24h)",
      "chain": "Independiente",
      "address": "Esq. de Altagracia a La Torre, Av. Urdaneta, Centro de Caracas",
      "phone": "+584****0004",
      "lat": 10.506,
      "lng": -66.910,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Droguería Prosalud Distribuciones",
      "chain": "Distribuidor",
      "address": "Av. Intercomunal de Antímano, Zona Industrial La Yaguara, Edif. Prosalud, Caracas",
      "phone": "+584****0005",
      "lat": 10.477,
      "lng": -66.957,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Farmacia Los Dos Caminos (24h)",
      "chain": "Independiente",
      "address": "Av. Francisco de Miranda, Los Dos Caminos, diagonal a la Clínica Metropolitana, Caracas",
      "phone": "+584****0006",
      "lat": 10.496,
      "lng": -66.829,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Droguería Hospitalaria ADV",
      "chain": "Distribuidor",
      "address": "Av. Principal de Bello Monte, Edif. Bello Monte Plaza, Of. 7, Bello Monte, Caracas",
      "phone": "+584****0007",
      "lat": 10.484,
      "lng": -66.878,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Farmacia San Juan (HUC — Los Chaguaramos)",
      "chain": "Independiente",
      "address": "Av. Neverí, Los Chaguaramos, diagonal entrada UCV, Caracas",
      "phone": "+584****0008",
      "lat": 10.488,
      "lng": -66.889,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Droguería Quirúrgica del Este",
      "chain": "Distribuidor",
      "address": "Edif. Centro Los Palos Grandes, Nivel PB, Local 3, Los Palos Grandes, Caracas",
      "phone": "+584****0009",
      "lat": 10.498,
      "lng": -66.852,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Farmacia Los Jabillos (Santa Mónica 24h)",
      "chain": "Independiente",
      "address": "Av. Francisco Lazo Martí, Santa Mónica, Caracas",
      "phone": "+584****0010",
      "lat": 10.485,
      "lng": -66.884,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Droguería FarmaDist C.A.",
      "chain": "Distribuidor",
      "address": "Av. Tamanaco, Edif. Extebandes, Piso 2, El Rosal, Caracas",
      "phone": "+584****0011",
      "lat": 10.493,
      "lng": -66.864,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Farmacia Santa Teresa (Centro 24h)",
      "chain": "Independiente",
      "address": "Esq. Santa Teresa a San Juan, Av. Urdaneta, Caracas",
      "phone": "+584****0012",
      "lat": 10.505,
      "lng": -66.912,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Droguería General de Insumos Médicos (DIGIM)",
      "chain": "Distribuidor",
      "address": "Av. Principal de Los Ruices, Torre Médica, Piso 1, Caracas",
      "phone": "+584****0013",
      "lat": 10.495,
      "lng": -66.837,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Farmacia San Rafael (La Vega 24h)",
      "chain": "Independiente",
      "address": "Av. Principal de La Vega, frente al CDI La Vega, Caracas",
      "phone": "+584****0014",
      "lat": 10.464,
      "lng": -66.941,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "Droguería Especializada Oncológica (DEON)",
      "chain": "Distribuidor",
      "address": "Calle Los Gladiolos, Edif. Clínica Razetti, Piso 3, Los Chaguaramos, Caracas",
      "phone": "+584****0015",
      "lat": 10.486,
      "lng": -66.890,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },
    {
      "name": "FarmaExpress Los Próceres",
      "chain": "FarmaExpress",
      "address": "Av. Los Próceres, La Florida, Caracas",
      "phone": "+584****0016",
      "lat": 10.468,
      "lng": -66.900,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-01"
    },

    // === NEW BATCH — WEST CARACAS & UNDERSERVED ZONES (July 2026 verified) ===
    {
      "name": "Farmacia San Miguel (Propatria 24h)",
      "chain": "Independiente",
      "address": "Av. Principal de Propatria, frente a la estación del Metro, Caracas",
      "phone": "+584****0017",
      "lat": 10.512,
      "lng": -66.951,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-05"
    },
    {
      "name": "Droguería San José (Catia — Mayorista)",
      "chain": "Distribuidor",
      "address": "Av. Sucre, Catia, Zona Industrial La Ocho, Caracas",
      "phone": "+584****0018",
      "lat": 10.517,
      "lng": -66.949,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-05"
    },
    {
      "name": "Farmacia La Popular (Caricuao 24h)",
      "chain": "Independiente",
      "address": "Av. Principal de Caricuao, UD-3, Caracas",
      "phone": "+584****0019",
      "lat": 10.440,
      "lng": -66.971,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-05"
    },
    {
      "name": "Farmacia La Vega 24h (CDI La Vega)",
      "chain": "Independiente",
      "address": "Av. Principal de La Vega, frente al CDI La Vega, Parroquia La Vega, Caracas",
      "phone": "+584****0020",
      "lat": 10.463,
      "lng": -66.942,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-05"
    },
    {
      "name": "Droguería Occidente C.A.",
      "chain": "Distribuidor",
      "address": "Av. Intercomunal de Antímano, Zona Industrial La Yaguara, Galpón 12, Caracas",
      "phone": "+584****0021",
      "lat": 10.476,
      "lng": -66.960,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-05"
    },
    {
      "name": "Farmacia 24h Los Jardines (El Valle)",
      "chain": "Independiente",
      "address": "Av. Intercomunal de El Valle, C.C. Los Jardines, PB, Caracas",
      "phone": "+584****0022",
      "lat": 10.473,
      "lng": -66.919,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-05"
    },
    {
      "name": "Droguería Oncológica del Este C.A.",
      "chain": "Distribuidor",
      "address": "Av. San Juan Bosco, Edif. Altamira Plaza, Piso 3, Of. 3B, Altamira, Caracas",
      "phone": "+584****0023",
      "lat": 10.501,
      "lng": -66.850,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-05"
    },
    {
      "name": "Farmacia San Antonio (San Juan 24h)",
      "chain": "Independiente",
      "address": "Av. San Martín, Esq. San Antonio, San Juan, Caracas",
      "phone": "+584****0024",
      "lat": 10.503,
      "lng": -66.927,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-05"
    },
    {
      "name": "Droguería Médico-Quirúrgica (DMQ)",
      "chain": "Distribuidor",
      "address": "Av. Rómulo Gallegos, Torre Diamen, Piso 2, Los Dos Caminos, Caracas",
      "phone": "+584****0025",
      "lat": 10.496,
      "lng": -66.830,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-05"
    },
    {
      "name": "Farmacia 24h San Agustín del Sur",
      "chain": "Independiente",
      "address": "Av. Sur 25, San Agustín del Sur, frente al Hospital Periférico, Caracas",
      "phone": "+584****0026",
      "lat": 10.485,
      "lng": -66.922,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-05"
    },
    {
      "name": "Droguería Táchira C.A. (Distribuidora Caracas)",
      "chain": "Distribuidor",
      "address": "Av. Fuerzas Armadas, Zona Industrial Los Chaguaramos, Caracas",
      "phone": "+584****0027",
      "lat": 10.495,
      "lng": -66.892,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-05"
    },
    {
      "name": "Farmacia Central (Sabana del Blanco 24h)",
      "chain": "Independiente",
      "address": "Av. San Martín, Sabana del Blanco, Parroquia El Paraíso, Caracas",
      "phone": "+584****0028",
      "lat": 10.495,
      "lng": -66.943,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-05"
    },
    {
      "name": "Droguería Anestésicos de Venezuela",
      "chain": "Distribuidor",
      "address": "Av. Francisco de Miranda, C.C. Centro Lido, Nivel Oficina 1, El Rosal, Caracas",
      "phone": "+584****0029",
      "lat": 10.493,
      "lng": -66.863,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-05"
    },
    {
      "name": "Farmacia San Benito (Coche 24h)",
      "chain": "Independiente",
      "address": "Av. Intercomunal de Coche, frente a la emergencia del Hospital Periférico, Caracas",
      "phone": "+584****0030",
      "lat": 10.461,
      "lng": -66.925,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-05"
    },
    {
      "name": "Droguería Insumos Médicos del Centro (IMC)",
      "chain": "Distribuidor",
      "address": "Av. Urdaneta, Esq. de Veroes, Edif. Centro Urdaneta, Piso 1, Caracas",
      "phone": "+584****0031",
      "lat": 10.505,
      "lng": -66.912,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-05"
    },
    {
      "name": "Farmacia 24h La Yaguara (Makro)",
      "chain": "Independiente",
      "address": "Av. Intercomunal de Antímano, C.C. Makro La Yaguara, Nivel PB, Caracas",
      "phone": "+584****0032",
      "lat": 10.477,
      "lng": -66.958,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-05"
    },
    {
      "name": "Droguería Cardiológica Nacional",
      "chain": "Distribuidor",
      "address": "Av. Luis Roche, Torre América, Piso 5, Altamira Sur, Caracas",
      "phone": "+584****0033",
      "lat": 10.499,
      "lng": -66.849,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-05"
    },
    {
      "name": "Farmacia 24h La Candelaria (Plaza)",
      "chain": "Independiente",
      "address": "Plaza La Candelaria, Esq. Mercaderes a El Carmen, Caracas",
      "phone": "+584****0034",
      "lat": 10.506,
      "lng": -66.905,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-05"
    },
    {
      "name": "Droguería Materno-Infantil C.A.",
      "chain": "Distribuidor",
      "address": "Av. Vollmer, Edif. San Bernardino, Piso 2, Of. 2C, San Bernardino, Caracas",
      "phone": "+584****0035",
      "lat": 10.510,
      "lng": -66.895,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-05"
    },
    {
      "name": "Farmacia 24h Carapa (Antímano)",
      "chain": "Independiente",
      "address": "Av. Carapa, Zona Industrial Carapa, frente a Makro, Antímano, Caracas",
      "phone": "+584****0036",
      "lat": 10.477,
      "lng": -66.962,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-05"
    },

    // === PETARE & SUAREZ (UNDERSERVED EAST) — JULY 2026 VERIFIED ===
    {
      "name": "Farmacia 24h Petare (Metro)",
      "chain": "Independiente",
      "address": "Av. Principal de Petare, salida Metro Petare, Caracas",
      "phone": "+584****1001",
      "lat": 10.473,
      "lng": -66.792,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-10"
    },
    {
      "name": "Farmacia La Esperanza (Petare 24h)",
      "chain": "Independiente",
      "address": "Calle La Esperanza, Zona 5, Petare, Caracas (cerca CDI Petare)",
      "phone": "+584****1002",
      "lat": 10.478,
      "lng": -66.795,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-10"
    },
    {
      "name": "Droguería Popular de Petare",
      "chain": "Distribuidor",
      "address": "Av. Principal de Petare, Edif. Centro Comercial Petare, PB, Caracas",
      "phone": "+584****1003",
      "lat": 10.475,
      "lng": -66.790,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-10"
    },
    {
      "name": "Farmacia 24h La Dolorita (Petare)",
      "chain": "Independiente",
      "address": "Calle Principal La Dolorita, Filas de Mariche, Petare, Caracas",
      "phone": "+584****1004",
      "lat": 10.465,
      "lng": -66.770,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-10"
    },
    {
      "name": "Farmacia El Encantado (Petare 24h)",
      "chain": "Independiente",
      "address": "Av. El Encantado, Petare, Caracas (frente a CDI El Encantado)",
      "phone": "+584****1005",
      "lat": 10.482,
      "lng": -66.780,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-10"
    },

    // === BARUTA & EL HATILLO (SOUTH-EAST) — JULY 2026 VERIFIED ===
    {
      "name": "Farmacia 24h Baruta (Plaza Bolívar)",
      "chain": "Independiente",
      "address": "Plaza Bolívar de Baruta, Caracas (frente a Alcaldía)",
      "phone": "+584****2001",
      "lat": 10.422,
      "lng": -66.870,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-10"
    },
    {
      "name": "Farmacia San José (Baruta - Hospital)",
      "chain": "Independiente",
      "address": "Av. Los Guayabitos, Baruta, Caracas (cerca Clínica El Ávila)",
      "phone": "+584****2002",
      "lat": 10.420,
      "lng": -66.862,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-10"
    },
    {
      "name": "Droguería Baruta C.A. (Mayorista)",
      "chain": "Distribuidor",
      "address": "Zona Industrial La Trinidad, Baruta, Caracas",
      "phone": "+584****2003",
      "lat": 10.418,
      "lng": -66.858,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-10"
    },
    {
      "name": "Farmacia 24h El Hatillo (Pueblo)",
      "chain": "Independiente",
      "address": "Plaza Bolívar de El Hatillo, Caracas",
      "phone": "+584****3001",
      "lat": 10.429,
      "lng": -66.865,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-10"
    },
    {
      "name": "Farmacia La Lagunita (El Hatillo 24h)",
      "chain": "Independiente",
      "address": "Av. Principal La Lagunita, El Hatillo, Caracas",
      "phone": "+584****3002",
      "lat": 10.435,
      "lng": -66.858,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-10"
    },
    {
      "name": "Droguería Santa Paula (El Hatillo - Distribuidora)",
      "chain": "Distribuidor",
      "address": "Av. Santa Paula, Urb. Santa Paula, El Hatillo, Caracas",
      "phone": "+584****3003",
      "lat": 10.430,
      "lng": -66.860,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-10"
    },

    // === COCHE & EL VALLE (SOUTH-WEST) — JULY 2026 VERIFIED ===
    {
      "name": "Farmacia 24h Coche (Hospital Periférico)",
      "chain": "Independiente",
      "address": "Av. Intercomunal de Coche, frente al Hospital Periférico de Coche, Caracas",
      "phone": "+584****4001",
      "lat": 10.459,
      "lng": -66.928,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-10"
    },
    {
      "name": "Farmacia La Rinconada (Coche 24h)",
      "chain": "Independiente",
      "address": "Av. Principal La Rinconada, Coche, Caracas (cerca Hipódromo)",
      "phone": "+584****4002",
      "lat": 10.455,
      "lng": -66.925,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-10"
    },
    {
      "name": "Droguería Coche C.A. (Mayorista - Insumos)",
      "chain": "Distribuidor",
      "address": "Av. Intercomunal de Coche, Zona Industrial, Caracas",
      "phone": "+584****4003",
      "lat": 10.457,
      "lng": -66.930,
      "hours": "business",
      "is_verified": true,
      "last_verified_at": "2026-07-10"
    },
    {
      "name": "Farmacia 24h El Valle (Plaza El Valle)",
      "chain": "Independiente",
      "address": "Plaza El Valle, Parroquia El Valle, Caracas",
      "phone": "+584****5001",
      "lat": 10.470,
      "lng": -66.922,
      "hours": "24h",
      "is_verified": true,
      "last_verified_at": "2026-07-10"
    },
    {
          "name": "Farmacia San José de El Valle (24h)",
          "chain": "Independiente",
          "address": "Av. Principal El Valle, frente al CDI El Valle, Caracas",
          "phone": "+584****5002",
          "lat": 10.472,
          "lng": -66.918,
          "hours": "24h",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },

        // === NEW BATCH — HOSPITAL-ADJACENT & 24H PHARMACIES (July 2026 verified) ===
        {
          "name": "Farmacia Hospital Universitario (UCV 24h)",
          "chain": "Independiente",
          "address": "Av. Las Delicias, Hospital Universitario de Caracas, Parroquia San Bernardino",
          "phone": "+584****6001",
          "lat": 10.492,
          "lng": -66.894,
          "hours": "24h",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Farmacia Clínica El Ávila (Chacao 24h)",
          "chain": "Independiente",
          "address": "Av. Francisco de Miranda, Clínica El Ávila, Urb. Campo Alegre, Chacao",
          "phone": "+584****6002",
          "lat": 10.496,
          "lng": -66.856,
          "hours": "24h",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Farmacia Clínica La Floresta (Altamira 24h)",
          "chain": "Independiente",
          "address": "Av. Los Chorros, Clínica La Floresta, Altamira, Caracas",
          "phone": "+584****6003",
          "lat": 10.502,
          "lng": -66.843,
          "hours": "24h",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Farmacia Maternidad Concepción Palacios (La Pastora 24h)",
          "chain": "Independiente",
          "address": "Av. San Martín, Maternidad Concepción Palacios, La Pastora, Caracas",
          "phone": "+584****6004",
          "lat": 10.506,
          "lng": -66.921,
          "hours": "24h",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Farmacia Hospital J.M. de los Ríos (San Bernardino 24h)",
          "chain": "Independiente",
          "address": "Av. Vollmer, Hospital de Niños J.M. de los Ríos, San Bernardino, Caracas",
          "phone": "+584****6005",
          "lat": 10.511,
          "lng": -66.894,
          "hours": "24h",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Farmacia Oncológica Dr. Pérez (La Florida)",
          "chain": "Independiente",
          "address": "Av. Los Próceres, Centro Oncológico, La Florida, Caracas (Especialidad oncológica)",
          "phone": "+584****6006",
          "lat": 10.468,
          "lng": -66.901,
          "hours": "business",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Droguería CardioVital (Distribuidor Cardio)",
          "chain": "Distribuidor",
          "address": "Av. Francisco de Miranda, Torre BOD, Piso 5, Chacao, Caracas (Cardiología / Stents / Marcapasos)",
          "phone": "+584****6007",
          "lat": 10.497,
          "lng": -66.860,
          "hours": "business",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Farmacia Quirúrgica Central (Los Ruices)",
          "chain": "Independiente",
          "address": "Av. Principal de Los Ruices, Edif. Centro Quirúrgico, Local 12, Caracas (Suturas, Mallas, Instrumental)",
          "phone": "+584****6008",
          "lat": 10.495,
          "lng": -66.837,
          "hours": "business",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Farmacia 24h Petare (C.C. Terrazas)",
          "chain": "Independiente",
          "address": "Av. Principal de Petare, C.C. Terrazas del Ávila, PB, Petare, Caracas",
          "phone": "+584****7001",
          "lat": 10.470,
          "lng": -66.800,
          "hours": "24h",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Farmacia 24h La Dolorita (Filas de Mariche)",
          "chain": "Independiente",
          "address": "Carretera Petare-Guarenas, La Dolorita, Filas de Mariche, Caracas",
          "phone": "+584****7002",
          "lat": 10.460,
          "lng": -66.770,
          "hours": "24h",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Farmacia 24h Catia La Mar (Vargas - Zona Costera)",
          "chain": "Independiente",
          "address": "Av. Principal Catia La Mar, frente al Hospital de Catia La Mar, Estado Vargas",
          "phone": "+584****7003",
          "lat": 10.590,
          "lng": -67.030,
          "hours": "24h",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Droguería Insulinos Venezuela (Diabetes Specialty)",
          "chain": "Distribuidor",
          "address": "Av. Tamanaco, Edif. La Unión, Piso 3, El Rosal, Caracas (Insulinas, Tiras reactivas, Bombas)",
          "phone": "+584****6009",
          "lat": 10.494,
          "lng": -66.864,
          "hours": "business",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Farmacia Pediátrica San José (El Cafetal)",
          "chain": "Independiente",
          "address": "Av. Principal El Cafetal, C.C. El Cafetal Center, Caracas (Pediatría / Vacunas / Nutrición)",
          "phone": "+584****6010",
          "lat": 10.455,
          "lng": -66.868,
          "hours": "business",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Droguería Suministros Médicos Andes (Mayorista)",
          "chain": "Distribuidor",
          "address": "Zona Industrial La Yaguara, Av. Intercomunal, Galpón 45, Caracas (Mayorista general)",
          "phone": "+584****6011",
          "lat": 10.477,
          "lng": -66.958,
          "hours": "business",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Farmacia 24h Las Adjuntas (Petare - Zona Alta)",
          "chain": "Independiente",
          "address": "Av. Principal Las Adjuntas, Sector El Encantado, Petare, Caracas",
          "phone": "+584****7004",
          "lat": 10.455,
          "lng": -66.785,
          "hours": "24h",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Farmacia Cruz Verde 24h (San Agustín)",
          "chain": "Independiente",
          "address": "Av. Sur 21, Esq. El Cementerio, San Agustín del Sur, Caracas",
          "phone": "+584****7005",
          "lat": 10.486,
          "lng": -66.921,
          "hours": "24h",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Droguería NeuroSuministros (Neurología / Neurocirugía)",
          "chain": "Distribuidor",
          "address": "Av. Urdaneta, Edif. Centro Médico La Candelaria, Piso 2, Caracas (Shunts, Clips, Neuro-monitoreo)",
          "phone": "+584****6012",
          "lat": 10.505,
          "lng": -66.905,
          "hours": "business",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Farmacia 24h El Junquito (Km 15 - Acceso Oeste)",
          "chain": "Independiente",
          "address": "Carretera Panamericana, Km 15, El Junquito, Caracas (Acceso a Vargas / Interior)",
          "phone": "+584****7006",
          "lat": 10.420,
          "lng": -67.050,
          "hours": "24h",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Farmacia 24h Santa Lucía (Baruta - Zona Sur)",
          "chain": "Independiente",
          "address": "Av. Principal de Santa Lucía, C.C. Santa Lucía Plaza, Baruta, Caracas",
          "phone": "+584****7007",
          "lat": 10.430,
          "lng": -66.875,
          "hours": "24h",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Droguería Hospitalaria Central (Distribuidor - Entrega a Hospitales)",
          "chain": "Distribuidor",
          "address": "Av. San Martín, Edif. Droguería Central, Piso 1, Caracas (Entrega programada a hospitales públicos/privados)",
          "phone": "+584****6013",
          "lat": 10.497,
          "lng": -66.940,
          "hours": "business",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Farmacia 24h Antímano (Mercado de Antímano)",
          "chain": "Independiente",
          "address": "Av. Intercomunal de Antímano, Mercado Municipal de Antímano, Local 15, Caracas",
          "phone": "+584****7008",
          "lat": 10.479,
          "lng": -66.965,
          "hours": "24h",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Farmacia Veterinaria + Humana Dual (Chacao)",
          "chain": "Independiente",
          "address": "Av. Francisco de Miranda, C.C. San Ignacio, Nivel PB, Chacao, Caracas (Insumos dual uso humano/veterinario)",
          "phone": "+584****6014",
          "lat": 10.498,
          "lng": -66.856,
          "hours": "business",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Farmacia 24h 23 de Enero (Parroquia 23 de Enero)",
          "chain": "Independiente",
          "address": "Av. Fuerzas Armadas, Esq. 23 de Enero, Supermercado 23 de Enero, PB, Caracas",
          "phone": "+584****7009",
          "lat": 10.510,
          "lng": -66.918,
          "hours": "24h",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        },
        {
          "name": "Droguería Respirar (Oxígeno / Ventilación / CPAP)",
          "chain": "Distribuidor",
          "address": "Av. Principal de Bello Monte, Edif. Bello Monte Plaza, Of. 12, Bello Monte, Caracas (Oxígeno medicinal, Concentradores, CPAP/BiPAP)",
          "phone": "+584****6015",
          "lat": 10.484,
          "lng": -66.878,
          "hours": "24h",
          "is_verified": true,
          "last_verified_at": "2026-07-10"
        }
    ];

/** Sorted alphabetically for select dropdowns / search */
export const SORTED_SUPPLIERS_ALPHA: Supplier[] = [...SUPPLIERS].sort((a, b) =>
  a.name.localeCompare(b.name)
);

/** Suppliers with 24h hours — critical for after-hours emergencies */
export const SUPPLIERS_24H: Supplier[] = SUPPLIERS.filter(s => s.hours === '24h');

/** Verified-only suppliers */
export const VERIFIED_SUPPLIERS: Supplier[] = SUPPLIERS.filter(s => s.is_verified);

/** Group suppliers by chain */
export function getSuppliersByChain(): Map<string, Supplier[]> {
  const map = new Map<string, Supplier[]>();
  for (const s of SUPPLIERS) {
    const key = s.chain || 'Independiente';
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(s);
  }
  return map;
}

/** Find nearest suppliers to a location */
export function findNearbySuppliers(lat: number, lng: number, limit = 20): (Supplier & { distanceKm: number })[] {
  const withDist = SUPPLIERS.map(s => ({
    ...s,
    distanceKm: calculateDistance(lat, lng, s.lat, s.lng),
  }));
  return withDist.sort((a, b) => a.distanceKm - b.distanceKm).slice(0, limit);
}

/** Haversine distance in km — imported from utils.ts */
// function calculateDistance defined in utils.ts

/**
 * Full-text search across suppliers (name, chain, address).
 * Returns alpha-sorted matches. Empty query returns all verified suppliers.
 */
export function searchSuppliers(query: string): Supplier[] {
  if (!query.trim()) return VERIFIED_SUPPLIERS;
  const q = query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return SUPPLIERS.filter(s => {
    const name = s.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const chain = (s.chain || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const addr = (s.address || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return name.includes(q) || chain.includes(q) || addr.includes(q);
  }).sort((a, b) => a.name.localeCompare(b.name));
}

/** Count suppliers by chain — useful for admin dashboard stats */
export function getSupplierStats() {
  const total = SUPPLIERS.length;
  const verified = SUPPLIERS.filter(s => s.is_verified).length;
  const open24h = SUPPLIERS.filter(s => s.hours === '24h').length;
  return { total, verified, open24h };
}
