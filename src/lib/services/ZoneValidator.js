// src/lib/services/ZoneValidator.js
export class ZoneValidator {
  static MELUN = { lat: 48.5396, lng: 2.6603 };
  static RAYON_KM = 30;

  static distanceKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  }

  static estDansLaZone(lat, lng, codePostal) {
    const dans91 = String(codePostal).startsWith("91");
    const d = this.distanceKm(lat, lng, this.MELUN.lat, this.MELUN.lng);
    return dans91 || d <= this.RAYON_KM;
  }
}