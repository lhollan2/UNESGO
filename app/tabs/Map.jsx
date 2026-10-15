import { StyleSheet, Text, View } from 'react-native'
import { useFocusEffect } from 'expo-router'
import { useRef, useCallback } from "react";
import { ScanProvider, useScan } from './location';
import MapView, { Marker, Circle } from 'react-native-maps';

function calculateInitialRegion(scanCenter, scanRad) {
    if (!scanCenter || !scanRad) {
        return {
            latitude: 0,
            longitude: 0,
            latitudeDelta: 0.1,
            longitudeDelta: 0.1,
        };
    }

    const latitudeRadians = scanCenter.latitude * Math.PI / 180;

    const longitudeKmPerDegree = 111.32 * Math.cos(latitudeRadians);

    const longitudeDelta = (2 * scanRad) / longitudeKmPerDegree;

    const latitudeDelta = (2 * scanRad) / 111.32;

    return {
        latitude: scanCenter.latitude,
        longitude: scanCenter.longitude,
        latitudeDelta: latitudeDelta,
        longitudeDelta: longitudeDelta,
    };
}


export default function Map() {
const {siteList} = useScan();
const {language} = useScan();
const {latestLat, latestLon} = useScan();
const {location} = useScan(); 
const {scanCenter} = useScan();
const {scanRad} = useScan(); 
const initialRegion = calculateInitialRegion(scanCenter, scanRad);
const mapRef = useRef(null);


useFocusEffect(
    useCallback(() => {
        if (!scanCenter || !mapRef.current) return;
            const region = calculateInitialRegion(scanCenter, scanRad);
            mapRef.current.animateToRegion(region, 500);
    }, [scanCenter, scanRad])
);



    return (
        <View style={{ flex: 1 }}>
            <MapView style={{ flex: 1 }} initialRegion={initialRegion} ref={mapRef}>
                {scanCenter && (
                    <Circle
                        center={{latitude: scanCenter.latitude, longitude: scanCenter.longitude}}
                        radius={scanRad * 1000}
                    />
                )}
                {scanCenter && (
                    <Marker
                        coordinate={{latitude: scanCenter.latitude, longitude: scanCenter.longitude }}
                        title="Current Location"
                        pinColor="blue"
                    />
                )}
                {siteList.map((site, index) => (
                    <Marker
                        key={index}
                        coordinate={{ latitude: site.coordinates.lat, longitude: site.coordinates.lon }}
                        title={site[language]}
                    />
                ))}

            </MapView>
            
        </View>
    );
}

const styles = StyleSheet.create({
    container: { //So this style sub-property dictates how content will be arranged in this conainter object.  We apply this to the <view> object(?)
        flex: 1, //This property allows this container to take up the entire height of the screen
        alignItems: 'center', //This aligns content on the x-axis
        justifyContent: 'center', //This organizes objects in the y direction.
        backgroundColor: '#107c53'
    },
    title: {
        fontWeight: 'bold',
        fontSize: 18,
    },
    card: {
        background: '#eee',
        padding: 20,
        borderRadius: 5,
        boxShadow: '4px 4px rgba(0,0,0,0.1)'
    },
    link: {
        marginVertical: 10,
        borderBottomWidth: 1
    },
    img:{
        marginVertical: 20,
        width: 300,
        height: 300
    }
})