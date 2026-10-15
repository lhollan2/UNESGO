import React, { useState, useEffect, useRef, createContext, useContext } from "react";
import { StyleSheet, Text, View, Button, FlatList, TouchableOpacity, TextInput, Keyboard, TouchableWithoutFeedback } from "react-native";
import * as Location from "expo-location";
import {Host, Picker} from "@expo/ui";
import Slider from '@react-native-community/slider';


    const ScanContext = createContext();

    export function ScanProvider({ children }) {
        const [scanCenter, setScanCenter] = useState(null);
        const [location, setLocation] = useState(null);
        const [siteList, setList] = useState([]);
        const [scanRad, setScanRad] = useState(0);
        const [scanMode, setScanMode] = useState("Manual");
        const [language, setLanguage] = useState("name_en");
        const [latestLat, setLatestLat] = useState(0);
        const [latestLon, setLatestLon] = useState(0);


        return (
            <ScanContext.Provider value={{
                scanCenter,
                setScanCenter,

                location,
                setLocation,

                siteList,
                setList,

                scanRad,
                setScanRad,

                scanMode,
                setScanMode,

                language,
                setLanguage,

                latestLat,
                setLatestLat,

                latestLon,
                setLatestLon
            }}>
                {children}
            </ScanContext.Provider>
        );
    }
    
    export function useScan() {
        return useContext(ScanContext);
    }

export default function App() {
    const { scanCenter, setScanCenter, location, setLocation, siteList, setList, scanRad, setScanRad, scanMode, setScanMode, language, setLanguage, latestLat, setLatestLat, latestLon, setLatestLon } = useScan();
    const [address, setAddress] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);
    const [subscription, setSubscription] = useState(null);
    const [targetLat, setTargetLat] = useState(null);
    const [targetLon, setTargetLon] = useState(null);
    const [lastDistance, setLastDistance] = useState(null);
    const distanceMode = useRef(0);
    const [site, setSite] = useState(null);
    const [keyboardVisible, setKeyboardVisible] = useState(false);
    const previousScanRad = useRef("");
    const hasFetchedLocation = useRef(false);
    const [customLat, setCustomLat] = useState("");
    const [customLon, setCustomLon] = useState("");
    const scanRequestId = useRef(0);
    
    const url_template = "https://data.unesco.org/api/explore/v2.1/catalog/datasets/whc001/records?select={language}%2Ccoordinates%2Ccategory%2cid_no&where=within_distance%28coordinates%2Cgeom%27POINT%28{longitude}+{latitude}%29%27%2C{distance}+km%29"

    var distance = 100 //radius of the scan in kilometers.  Initialized at 100.





/*
fetchData: The Golden Child Function
fetchData is one of the most important functions in the program, responsible for calling the UNESCO database and passing parameters along.
lang = language, long = longitude, and lat = latitude.  The latitude and longitude are used as the center point of the circle formed by the scan radius.
*/

    const fetchData = async (lang, long, lat, radius = scanRad) => {
        const requestId = scanRequestId.current;
        if (radius == "" || !Number.isFinite(radius) || radius <= 0) {
            return;
        }
           let complete_URL = url_template
                .replace("{language}", lang)
                .replace("{longitude}", String(long))
                .replace("{latitude}", String(lat))
                .replace("{distance}", String(radius));
            try {
                const response = await fetch(complete_URL);
                const data = await response.json();
                if (requestId !== scanRequestId.current){
                    return; // If the request ID does not match the current scan request ID, exit early to avoid setting stale data.
                }
                setList(data.results); //calls the setList function with the results from the UNESCO API

            } catch (error){
                console.error(error);
            }
        };

    useEffect(() => { //Note to self, I need to figure out what useEffect does in relation to normal functions.
    if (scanCenter) { 
        fetchData(language, scanCenter.longitude, scanCenter.latitude);
    }
    }   ,[language]);

    useEffect(() => { //Handles the appearance and disappearance of the keyboards used for inputs.
        const showListener = Keyboard.addListener("keyboardDidShow", () => {
            setKeyboardVisible(true);
        });
        
        const hideListener = Keyboard.addListener("keyboardDidHide", () => {
            setKeyboardVisible(false);
        });

        return () => {
            showListener.remove();
            hideListener.remove();
        };
    
    }, []);

    const toRad = (value) => (value * Math.PI) / 180; //Converts values to radians.  Used for calculating distance.

    const getLocation = async () => {
        setScanMode("Tracking");
        hasFetchedLocation.current = false;
        // Request User's Permission

        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
            setErrorMsg("Permission to access location was denied");
            return;
        }

        // Start watching position
        const sub = await Location.watchPositionAsync(
        {
            //Note to self: Update this so it checks every 10 seconds whether or not the user has moved x distance.  Right now this checks every 10 seconds or if the user moves x distance which can cause overload.
            accuracy: Location.Accuracy.High, 
            timeInterval: 1000, 
            distanceInterval: 5
        }, 
        async (newLocation) => {
            /*
                I could put a check here to update the location but I think it might be unnecessary because the tracking is still going to happen
                whether I update the variable or not so running an if(delta_coordinates) check would just be an additional calculation.

            */
            setLocation(newLocation);  //This sets the location value to the newly gathered location from the user's phone.
            if(!hasFetchedLocation.current) {
                hasFetchedLocation.current = true;  //hasFetchedLocation is set to false at the top of the function and this part checks to see if it's false.  If it is, we fetch data but if it's true, meaning that we already fetched data for this particular location, we don't bother re-querying
                setScanCenter({latitude: newLocation.coords.latitude, longitude: newLocation.coords.longitude});
                scanRequestId.current += 1; // Increment the scan request ID to indicate a new scan request is being made.
                await fetchData(language, newLocation.coords.longitude, newLocation.coords.latitude);
            }
            // Convert to human-readable address
            if(scanMode === "Tracking") {
                setLatestLat(newLocation.coords.latitude);  //latestLat and latestLon hold the values for the coordinates of the most recently inputted location, whether that location is the user's personal location or a custom scan location.
                setLatestLon(newLocation.coords.longitude);  
                let addr = await Location.reverseGeocodeAsync(newLocation.coords);  //reverseGeocodeAsync takes a pair of coordinates and then works backwards to extrapolate an address.
                if (addr.length > 0) {
                    const a = addr[0];
                    setAddress(`${a.city}, ${a.region}, ${a.country}`);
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
        }
            setAddress(null);
            //setTargetLat(null);
            //setTargetLon(null);
            //setLastDistance(null);
            setLatestLat(0);
            setLatestLon(0);
            setCustomLat("");
            setCustomLon("");
            setList([])
            //distanceMode.current = 0;
            setScanCenter(null);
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
    /*const shortRange = (lat1, lon1, lat2, lon2) => {

        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const radLat1 = toRad(lat1);
        const radLat2 = toRad(lat2);

        let distance = 6371 * Math.sqrt(Math.pow(dLon * Math.cos((radLat1 + radLat2)/2, 2)) + Math.pow(dLat, 2));

        return distance;*/

    /*

    */

    /*const calculateSelectedDistance = (lat1, lon1, lat2, lon2) => {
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
    }*/

    const handleCustomCoords = () => {
        // Require a valid scan radius
        if (scanRad == "" || !Number.isFinite(Number(scanRad)) || Number(scanRad) <= 0) {
            return;
        }
        if(customLat && customLon && scanMode != "Manual"){
            setScanCenter({latitude: customLat, longitude: customLon})
            setScanMode("Manual");
        }
        if(location && scanMode == "Tracking"){
            scanRequestId.current += 1; // Increment the scan request ID for this new fetch request
            fetchData(language, location.coords.longitude, location.coords.latitude);
        }
        let latitude;
        let longitude;
        // Both manual coordinates must be provided
        if (customLat != "" || customLon != ""){
            if(customLat == "" || customLon == ""){
                return;
            }
            
            latitude = Number(customLat);
            longitude = Number(customLon);

            if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180){
                return;
            }
        } else {
            //Use GPS coordinates if no manual coordinates were entered
            if (!scanCenter){
                return;
            }
            stopTracking();

            setScanMode("Manual");
            stopTracking();
            latitude = scanCenter.latitude;
            longitude = scanCenter.longitude;
        }
        Location.reverseGeocodeAsync({
            latitude,
            longitude
        })
        .then((addr) => {
            if (addr.length > 0) {
            const a = addr[0];
            setAddress(`${a.city ?? ""}, ${a.region ?? ""}, ${a.country ?? ""}`);
            } else {
                setAddress("No address found for these coordinates");
            }
        })
        .catch((error) => {
            console.error(error);
            setAddress("Unable to retrieve address");
        });
        setScanCenter({latitude: Number(latitude), longitude: Number(longitude)});
        setLatestLat(Number(latitude));
        setLatestLon(Number(longitude));
        scanRequestId.current += 1; // Increment the scan request ID for this new fetch request
        fetchData(language, longitude, latitude);
    }

    return (
        <TouchableWithoutFeedback onPress={() => {
            if(keyboardVisible) { 
                Keyboard.dismiss();
                }
            }
        }>
        <View style = {[{backgroundColor: '#0069b4'}, {justifyContent: 'center'}, {flex: 1}]}>
            
                <Text style = {{textAlign: "center"}}>
                    Lat: {latestLat}, Lon: {latestLon}
                </Text>

            {address && <Text style = {{textAlign: 'center'}}>Location: {address}</Text>}

            <Text>Scan Radius: {scanRad} km</Text>
            <Slider
                minimumValue={1}
                maximumValue={200}
                step={1}
                value={scanRad}
                onValueChange={setScanRad}
                onSlidingComplete={(value) => {
                    if (!scanCenter) return;
                    scanRequestId.current += 1;
                    fetchData(language, scanCenter.longitude, scanCenter.latitude, value);
                }}
            />
            <View style = {[styles.card]}>

            <TextInput
                value={customLat}
                onChangeText={setCustomLat}
                keyboardType="numbers-and-punctuation"
                placeholder="Enter latitude"
                style={{textAlign: "center"}}
            />

            <TextInput
                value={customLon}
                onChangeText={setCustomLon}
                keyboardType="numbers-and-punctuation"
                placeholder="Enter longitude"
                style={{textAlign: "center"}}
            />

            </View> 
                <Host
                    matchContents={{vertical: true}}
                >
                    <Picker
                        appearance="menu"
                        enabled={true}
                        selectedValue={language}
                        onValueChange={setLanguage}
                    >
                        <Picker.Item label="English" value="name_en"/>  
                        <Picker.Item label="Français" value="name_fr"/>
                        <Picker.Item label="Español" value="name_es"/> 
                        <Picker.Item label="Русский" value="name_ru"/> 
                        <Picker.Item label="عربي" value="name_ar"/> 
                        <Picker.Item label="中国人" value="name_zh"/> 
                    </Picker>
                </Host>

            <View style = {[styles.card, {marginVertical: 5}]}>
            <Button title="Scan Coordinates" color = "#eee" onPress={handleCustomCoords} />
            </View>

            <View style = {[styles.card, {marginVertical: 5}]}>
            <Button title="Track Location" onPress={getLocation} />
            </View>

            {errorMsg && <Text> {errorMsg}</Text>}
            <View style = {[styles.card, {marginVertical: 5}]}>
            <Button title = "Stop Tracking" color = "#eee" onPress={stopTracking}/>
            </View>
            

            {siteList.length >  0 && (
            <View>
            {siteList.length > 0 && (
            <FlatList
            data={siteList}
            keyExtractor={(item) => item.id_no.toString()}
                style={{ maxHeight: 200, width: "90%", alignSelf: "center" }}
                renderItem={({ item }) => (
            <TouchableOpacity
                style={{
                padding: 10,
                borderBottomWidth: 1,
                backgroundColor: site === item ? "#ccc" : "#fff",
                alignItems: "center"
                }}
            >
            <Text>{item[language]}</Text>
            <Text>Coordinates: {item.coordinates.lat}, {item.coordinates.lon}</Text>
            <Text>Total Distance: {haversineDistance(
                scanMode == "Tracking"
                    ? location.coords.latitude
                    : scanCenter.latitude,
                scanMode == "Tracking"
                    ? location.coords.longitude
                    : scanCenter.longitude,
                    item.coordinates.lat, 
                    item.coordinates.lon)}
            </Text>
            </TouchableOpacity>
            )}
            />
                 )}
            </View>
            )}
            
            
        </View>
     </TouchableWithoutFeedback>       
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


//Code cold storage:
/*
<View style = {styles.card, { position: 'abosolute', top: 20, left: 100}}>
            <Button title="Set to French" onPress={() => {setLanguage("name_fr"); fetchData("name_fr", location.coords.longitude, location.coords.latitude, 100)}}/>
            </View>
            <View style = {styles.card, { position: 'abosolute', top: 20, right: 100}}>
            <Button title="Set to English" onPress={() => {setLanguage("name_en"); fetchData("name_en", location.coords.longitude, location.coords.latitude, 100)}}/>
            </View>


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
            <Button title="Fetch Data" onPress={() =>{fetchData(language, location.coords.longitude, location.coords.latitude, 100)}} />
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
            <Button title="Fetch Data" onPress={() =>
                {  
                    if(location) {
                        fetchData(language, location.coords.longitude, location.coords.latitude, scanRad)
                    }
                }
            } />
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

                setSite(data.results[0]);
            } catch (error){
                console.error(error);
            }
        };

        fetchData();
    }, []);

*/
