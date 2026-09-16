import React, { useState, useEffect, useRef } from "react";
import { StyleSheet, Text, View, Button, FlatList, TouchableOpacity } from "react-native";
import * as Location from "expo-location";

export default function App() {
    const [location, setLocation] = useState(null);
    const [address, setAddress] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);
    const [subscription, setSubscription] = useState(null);
    const [targetLat, setTargetLat] = useState(null);
    const [targetLon, setTargetLon] = useState(null);
    const [latestLat, setLatestLat] = useState(null);
    const [latestLon, setLatestLon] = useState(null);
    const [lastDistance, setLastDistance] = useState(null);
    const distanceMode = useRef(0);
    const [site, setSite] = useState(null);
    const [siteList, setList] = useState([]);
    
    const url_template = "https://data.unesco.org/api/explore/v2.1/catalog/datasets/whc001/records?select={language}%2Ccoordinates%2Ccategory%2cid_no&where=within_distance%28coordinates%2Cgeom%27POINT%28{longitude}+{latitude}%29%27%2C{distance}+km%29"

    const [language, setLanguage] = useState("name_en");
    var distance = 100
    //var complete_URL = new String("https://data.unesco.org/api/explore/v2.1/catalog/datasets/whc001/records?select=name_en%2Ccoordinates%2Ccategory%2cid_no&limit=20&offset=0");

    useEffect(() => {
        const fetchData = async () => {
           let complete_URL = url_template
                .replace("{language}", "name_en")
                .replace("{longitude}", "2.3424")
                .replace("{latitude}", "48.8318")
                .replace("{distance}", "100");
                console.log(complete_URL)
            try {
                const response = await fetch(complete_URL);
                const data = await response.json();
                setList(data.results);

                //setSite(data.results);
            } catch (error){
                console.error(error);
            }
        };

        fetchData();
    }, []);

    const fetchData = async (lang, long, lat, radius) => {
           let complete_URL = url_template
                .replace("{language}", lang)
                .replace("{longitude}", String(long))
                .replace("{latitude}", String(lat))
                .replace("{distance}", String(radius));
                console.log(complete_URL)
                setLanguage(lang)
            try {
                const response = await fetch(complete_URL);
                const data = await response.json();
                setList(data.results);

                setSite(data.results[0]);
            } catch (error){
                console.error(error);
            }
        };

    const toRad = (value) => (value * Math.PI) / 180;

    const getLocation = async () => {
        // Request User's Permission

        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
            setErrorMsg("Permission to access location was denied");
            return;
        }

        // Start watching position
        const sub = await Location.watchPositionAsync(
        {
            accuracy: Location.Accuracy.Balanced, 
            distanceInterval: 10
        }, 
        async (newLocation) => {

            const speed = newLocation.coords.speed ?? 0;
            const now = Date.now();
            /*
                I could put a check here to update the location but I think it might be unnecessary because the tracking is still going to happen
                whether I update the variable or not so running an if(delta_coordinates) check would just be an additional calculation.

            */
            let desiredInterval;

            if (speed < 0.5) {
                // Standing still
                desiredInterval = 30000;
            }
            else if (speed < 5) {
                desiredInterval = 2000;
            }
            else if (speed < 25) {
                desiredInterval = 7500;
            }
            else {
                desiredInterval = 5000;
            }
            if (now - lastProcessedTime.current < desiredInterval) {
                return;
            }
            setLocation(newLocation);

            if (now - lastGeocodeTime.current > 15000){
                lastGeocodeTime.current = now;
                try {
                     let addr = await Location.reverseGeocodeAsync(newLocation.coords);
                    if (addr.length > 0) {
                        const a = addr[0];
                        setAddress(`${a.city}, ${a.region}, ${a.country}`);
                    }
                }
                catch(err){
                    console.log("Geocode Error: ", err);
                }
            }
        }
    );

    setSubscription(sub);

};

    const stopTracking = () => {
        if(subscription) {
            subscription.remove();
            setSubscription(null);
            setAddress(null);
            setLocation(null);
            setTargetLat(null);
            setTargetLon(null);
            setLastDistance(null);
            setLatestLat(0);
            setLatestLon(0);
            distanceMode.current = 0;
        }
    };

    const setTarget = () => {
    if (site && site.coordinates) {
        setTargetLat(site.coordinates.lat); // latitude is 2nd element
        setTargetLon(site.coordinates.lon); // longitude is 1st element
    }
};

    const haversineDistance = (lat1, lon1, lat2, lon2) => {
        let distance;

        const dLat = toRad(lat2 - lat1) / 2;
        const dLon = toRad(lon2 - lon1) / 2;

        const a =
            Math.sin(dLat) * Math.sin(dLat) +
            Math.cos(toRad(lat1)) *
                Math.cos(toRad(lat2)) *
                Math.sin(dLon) *
                Math.sin(dLon);

        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        distance = 6371 * c;

        return distance;
    }

    /*
        This function takes advantage of the equirectangular approximation function to calculate distance.  It becomes
        unreliable over long distance but it is a bit more mathematically efficient than a haversine calculation.
    */
    const shortRange = (lat1, lon1, lat2, lon2) => {

        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const radLat1 = toRad(lat1);
        const radLat2 = toRad(lat2);

        let distance = 6371 * Math.sqrt(Math.pow(dLon * Math.cos((radLat1 + radLat2)/2, 2)) + Math.pow(dLat, 2));

        return distance;
    }

    /*

    */

    const calculateDistance = (lat1, lon1, lat2, lon2) => {
        let returnDistance;

        if(lastDistance !== null){
            if(Math.abs(latestLat - lat1) < 0.000001 && Math.abs(latestLon - lon1) < 0.000001) {
                return lastDistance;
            }
            else {
                if(lastDistance >= 50) distanceMode.current = 0; else distanceMode.current = 1;

                if(distanceMode.current === 1){
                     returnDistance = shortRange(lat1, lon1, lat2, lon2);
                }
                else if(distanceMode.current === 0){
                    returnDistance = haversineDistance(lat1, lon1, lat2, lon2);
                }
                setLatestLat(lat1);
                setLatestLon(lon1);
                setLastDistance(returnDistance);
                return returnDistance;
            }
        }
        else{
            returnDistance = haversineDistance(lat1, lon1, lat2, lon2);
            setLatestLat(lat1);
            setLatestLon(lon1);
            setLastDistance(returnDistance);
            return returnDistance;
        }
    }

    return (
        <View style = {styles.container}>
            <View style = {[styles.card, {marginVertical: 5}]}>
            <Button title="Get Location" onPress={getLocation} />
            </View>
            {location && (
                <Text>
                    Lat: {location.coords.latitude}, Lon: {location.coords.longitude}
                </Text>
            )}
            {address && <Text>Location: {address}</Text>}

            <View style = {[styles.card, {marginVertical: 5}]}>
            <Button title="Fetch Data" onPress={() =>{fetchData("name_fr", location.coords.longitude, location.coords.latitude, 100)}} />
            </View>

            {language && <Text>Language: {language}</Text>}


            {errorMsg && <Text> {errorMsg}</Text>}
            <View style = {[styles.card, {marginVertical: 5}]}>
            <Button title = "Stop Tracking" color = "#eee" onPress={stopTracking}/>
            </View>

            <View>
            {siteList.length > 0 && (
            <FlatList
            data={siteList}
            keyExtractor={(item) => item.id_no.toString()}
                style={{ maxHeight: 200, width: "90%" }}
                renderItem={({ item }) => (
            <TouchableOpacity
                onPress={() => {setSite(item); setTarget}}
                style={{
                padding: 10,
                borderBottomWidth: 1,
                backgroundColor: site === item ? "#ccc" : "#fff"
                }}
            >
            <Text>{item[language]}</Text>
            </TouchableOpacity>
            )}
            />
                 )}
            </View>

            <View style = {[styles.card, {marginVertical: 5}]}>
            <Button title = "Get Coordinates" onPress= {setTarget}/>
            </View>

            {(targetLat !== null) && (location) && (
                <Text style = {{alignItems: 'center'}}>
                    Target Latitude: {targetLat}, Target Longitude: {targetLon}
                </Text>
            )}

            {(targetLat !== null) && (location) && (
                <Text style = {{alignItems: 'center'}}>
                    Current Target: {site[language]};
                </Text>
            )}

            <View style = {[styles.card, {marginVertical: 5}]}>
            <Button title = "Target Distance"/>
            </View>

            {(targetLat !== null) && (location) && (
                <Text style = {{alignItems: 'center'}}>
                    Total Distance (in km): {calculateDistance(location.coords.latitude, location.coords.longitude, targetLat, targetLon)}
                </Text>
            )}

        </View>
    );
}

const styles = StyleSheet.create({
    container: { //So this style sub-property dictates how content will be arranged in this conainter object.  We apply this to the <view> object(?)
        flex: 1, //This property allows this container to take up the entire height of the screen
        alignItems: 'center', //This aligns content on the x-axis
        justifyContent: 'center', //This organizes objects in the y direction.
        backgroundColor: '#0069b4'
    },
    title: {
        fontWeight: 'bold',
        fontSize: 18,
    },
    link: {
        marginVertical: 15,
        borderBottomWidth: 1
    },
    card: {
        backgroundColor: '#0069b4',
        padding: 20,
        borderRadius: 25,
        boxShadow: '4px 4px rgba(14, 69, 172, 0.51)',
        alignItems: 'center'
    },
    img:{
        marginVertical: 20,
        width: 250,
        height: 250
    }
})