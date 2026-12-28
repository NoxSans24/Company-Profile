import type { PropertyItem, PropertyListResponse } from "~/lib/wp-api";

export const DUMMY_PROPERTIES: PropertyItem[] = [
  {
    id: 1001,
    slug: "contoh-cluster-harmoni-residence",
    title: "[CONTOH] Cluster Harmoni Residence",
    excerpt:
      "Data contoh rumah primary 2 lantai di kawasan BSD City untuk pratinjau desain.",
    description:
      "<p><strong>Catatan Pratinjau:</strong> Ini adalah data contoh sementara untuk pratinjau tampilan. Ganti dengan data properti asli terverifikasi melalui WordPress CMS.</p><p>Hunian modern tropis dua lantai dengan tata ruang lapang, sirkulasi cahaya alami, dan akses dekat kawasan bisnis serta fasilitas keluarga.</p>",
    tujuan: "jual",
    status: "tersedia",
    tipe: "rumah_primary",
    harga: 1850000000,
    lokasi: "BSD City, Tangerang",
    luasTanah: 120,
    luasBangunan: 98,
    kamarTidur: 3,
    kamarMandi: 2,
    garasi: "2 Mobil",
    kondisi: "[CONTOH] Unit baru siap huni, kondisi bangunan standar developer.",
    legalitasTerverifikasi: "[CONTOH] SHM",
    fasilitas: [
      "Keamanan 24 Jam",
      "One Gate System",
      "Taman Lingkungan",
      "Carport 2 Mobil",
    ],
    fasilitasSekitar: [
      "[CONTOH] Akses tol dan stasiun KRL terdekat",
      "[CONTOH] Pusat belanja, sekolah, dan rumah sakit kawasan",
    ],
    petaEmbedUrl: "",
    unggulan: true,
    gallery: [
      {
        url: "/images/ask-house-cluster.jpg",
        width: 1200,
        height: 800,
        alt: "Foto contoh Cluster Harmoni Residence",
      },
      {
        url: "/images/ask-hero.jpg",
        width: 1200,
        height: 800,
        alt: "Tampak eksterior contoh properti",
      },
      {
        url: "/images/ask-townhouse.jpg",
        width: 1200,
        height: 800,
        alt: "Tampak courtyard contoh properti",
      },
      {
        url: "/images/ask-apartment.jpg",
        width: 1200,
        height: 800,
        alt: "Detail interior contoh properti",
      },
    ],
    updatedAt: "2026-12-18T00:00:00+07:00",
  },
  {
    id: 1002,
    slug: "contoh-ruko-boulevard-bintaro",
    title: "[CONTOH] Ruko 3 Lantai Boulevard Utama",
    excerpt:
      "Data contoh ruko komersial 3 lantai di koridor bisnis Bintaro untuk pratinjau.",
    description:
      "<p><strong>Catatan Pratinjau:</strong> Data contoh sementara. Ruko 3 lantai di jalur utama yang cocok untuk kantor, klinik, atau usaha ritel.</p>",
    tujuan: "jual",
    status: "tersedia",
    tipe: "ruko",
    harga: 4200000000,
    lokasi: "Bintaro Sektor 9, Tangerang Selatan",
    luasTanah: 90,
    luasBangunan: 240,
    kamarTidur: null,
    kamarMandi: 3,
    garasi: "Area Parkir Boulevard",
    kondisi: "[CONTOH] Siap pakai, akses langsung jalan utama.",
    legalitasTerverifikasi: "[CONTOH] SHM",
    fasilitas: ["Listrik 5500 VA", "Area Parkir Luas", "Akses Jalan Utama"],
    fasilitasSekitar: ["[CONTOH] Kawasan komersial & perkantoran Bintaro"],
    petaEmbedUrl: "",
    unggulan: true,
    gallery: [
      {
        url: "/images/ask-ruko.jpg",
        width: 1200,
        height: 800,
        alt: "Foto contoh Ruko 3 Lantai Boulevard Utama",
      },
    ],
    updatedAt: "2026-12-17T00:00:00+07:00",
  },
  {
    id: 1003,
    slug: "contoh-kavling-siap-bangun-cibubur",
    title: "[CONTOH] Kavling Siap Bangun Akses Tol",
    excerpt:
      "Data contoh tanah kavling datar siap bangun di Cibubur untuk pratinjau.",
    description:
      "<p><strong>Catatan Pratinjau:</strong> Data contoh sementara. Lahan kavling datar di lingkungan hunian berkembang dengan akses jalan lebar.</p>",
    tujuan: "jual",
    status: "tersedia",
    tipe: "tanah_kavling",
    harga: 2100000000,
    lokasi: "Cibubur, Jakarta Timur",
    luasTanah: 300,
    luasBangunan: null,
    kamarTidur: null,
    kamarMandi: null,
    garasi: "",
    kondisi: "[CONTOH] Tanah datar, batas kavling jelas, siap bangun.",
    legalitasTerverifikasi: "[CONTOH] SHM",
    fasilitas: ["Akses Jalan 2 Mobil", "Lingkungan Cluster"],
    fasilitasSekitar: ["[CONTOH] Dekat gerbang tol dan fasilitas umum"],
    petaEmbedUrl: "",
    unggulan: true,
    gallery: [
      {
        url: "/images/ask-kavling.jpg",
        width: 1200,
        height: 800,
        alt: "Foto contoh Kavling Siap Bangun Cibubur",
      },
    ],
    updatedAt: "2026-12-16T00:00:00+07:00",
  },
  {
    id: 1004,
    slug: "contoh-apartemen-2br-kuningan",
    title: "[CONTOH] Unit Apartemen 2BR Furnished",
    excerpt:
      "Data contoh unit apartemen 2 kamar tidur siap huni untuk disewa di Kuningan.",
    description:
      "<p><strong>Catatan Pratinjau:</strong> Data contoh sementara untuk listing sewa apartemen di pusat bisnis Jakarta Selatan.</p>",
    tujuan: "sewa",
    status: "tersedia",
    tipe: "apartemen",
    harga: 165000000,
    lokasi: "Kuningan, Jakarta Selatan",
    luasTanah: null,
    luasBangunan: 76,
    kamarTidur: 2,
    kamarMandi: 1,
    garasi: "1 Slot Parkir",
    kondisi: "[CONTOH] Fully furnished, siap huni.",
    legalitasTerverifikasi: "[CONTOH] Strata Title",
    fasilitas: ["Kolam Renang", "Pusat Kebugaran", "Kartu Akses Lift"],
    fasilitasSekitar: ["[CONTOH] Koridor perkantoran & transportasi umum"],
    petaEmbedUrl: "",
    unggulan: true,
    gallery: [
      {
        url: "/images/ask-apartment.jpg",
        width: 1200,
        height: 800,
        alt: "Foto contoh Apartemen 2BR Kuningan",
      },
    ],
    updatedAt: "2026-12-15T00:00:00+07:00",
  },
  {
    id: 1005,
    slug: "contoh-rumah-keluarga-dago",
    title: "[CONTOH] Rumah Keluarga Asri Renovasi Baru",
    excerpt:
      "Data contoh rumah secondary terawat di kawasan Dago Bandung untuk pratinjau.",
    description:
      "<p><strong>Catatan Pratinjau:</strong> Data contoh sementara. Rumah keluarga dengan halaman luas di lingkungan tenang Bandung Utara.</p>",
    tujuan: "jual",
    status: "tersedia",
    tipe: "rumah_secondary",
    harga: 3400000000,
    lokasi: "Dago, Bandung",
    luasTanah: 220,
    luasBangunan: 180,
    kamarTidur: 4,
    kamarMandi: 3,
    garasi: "2 Mobil",
    kondisi: "[CONTOH] Renovasi baru, atap dan instalasi telah diperbarui.",
    legalitasTerverifikasi: "[CONTOH] SHM",
    fasilitas: ["Halaman Belakang", "Keamanan 24 Jam", "Air PDAM & Jetpump"],
    fasilitasSekitar: ["[CONTOH] Kawasan pendidikan & kuliner Dago"],
    petaEmbedUrl: "",
    unggulan: true,
    gallery: [
      {
        url: "/images/ask-townhouse.jpg",
        width: 1200,
        height: 800,
        alt: "Foto contoh Rumah Keluarga Dago Bandung",
      },
    ],
    updatedAt: "2026-12-14T00:00:00+07:00",
  },
];

export function queryDummyProperties(
  params: Record<string, string | undefined>
): PropertyListResponse {
  let list = [...DUMMY_PROPERTIES];

  if (params.tujuan === "jual" || params.tujuan === "sewa") {
    list = list.filter((p) => p.tujuan === params.tujuan);
  }
  if (params.tipe) {
    list = list.filter((p) => p.tipe === params.tipe);
  }
  if (params.lokasi) {
    const q = params.lokasi.toLowerCase();
    list = list.filter((p) => p.lokasi.toLowerCase().includes(q));
  }
  if (params.max_harga) {
    const max = Number(params.max_harga);
    if (max > 0) list = list.filter((p) => (p.harga ?? 0) <= max);
  }
  if (params.min_lt) {
    const min = Number(params.min_lt);
    if (min > 0) list = list.filter((p) => (p.luasTanah ?? 0) >= min);
  }
  if (params.min_lb) {
    const min = Number(params.min_lb);
    if (min > 0) list = list.filter((p) => (p.luasBangunan ?? 0) >= min);
  }
  if (params.min_kt) {
    const min = Number(params.min_kt);
    if (min > 0) list = list.filter((p) => (p.kamarTidur ?? 0) >= min);
  }

  if (params.sort === "harga_asc") {
    list.sort((a, b) => {
      const pa = a.harga && a.harga > 0 ? a.harga : Number.POSITIVE_INFINITY;
      const pb = b.harga && b.harga > 0 ? b.harga : Number.POSITIVE_INFINITY;
      return pa - pb;
    });
  } else if (params.sort === "harga_desc") {
    list.sort((a, b) => (b.harga ?? 0) - (a.harga ?? 0));
  }

  const perPage = Number(params.per_page) || 12;
  const sliced = list.slice(0, perPage);

  return {
    items: sliced,
    total: list.length,
    page: 1,
    totalPages: 1,
    isDummy: true,
    availableFilters: {
      locations: Array.from(new Set(DUMMY_PROPERTIES.map((p) => p.lokasi))),
      types: Array.from(new Set(DUMMY_PROPERTIES.map((p) => p.tipe))),
      hasLandArea: true,
      hasBuildingArea: true,
      hasBedrooms: true,
    },
  };
}
