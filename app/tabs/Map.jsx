import { StyleSheet, Text, View } from 'react-native'
import { Link } from 'expo-router'
import React from "react";
import { ScanProvider, useScan } from './location';
import MapView, { Marker, Circle } from 'react-native-maps';

function calculateInitialRegion(scanCenter, scanRad) {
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


/*
    Note to self: The program crashes if I enter the map first because it's trying to calculate an initial region but scanCenter is null.  So I need to put some sort of check here and abort the calculation if scanCenter is null.
*/



    return (
        <View style={{ flex: 1 }}>
            <MapView style={{ flex: 1 }} initialRegion={initialRegion}>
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