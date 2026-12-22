import { mapColors, scale } from './colors';

/** Fond « carbone » de la carte Google (Android) : passé tel quel à `mapStyleOptions.json`. */
export const googleMapStyle = JSON.stringify([
  { elementType: 'geometry', stylers: [{ color: mapColors.land }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: scale.carbon500 }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: scale.carbon950 }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  {
    featureType: 'poi.park',
    elementType: 'geometry',
    stylers: [{ visibility: 'on' }, { color: mapColors.park }],
  },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: scale.carbon700 }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: scale.carbon800 }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: scale.carbon700 }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: scale.carbon600 }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: mapColors.water }] },
]);
