import { View, Text, Pressable, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect } from 'react';
import { ScanProvider, useScan } from './location';

const storageKey = 'savedSites';

export default function Contact() {
    const {siteList} = useScan();
    const [savedSites, setSavedSites] = useState([]);
    const [isLoaded, setIsLoaded] = useState(false);


    useEffect(() => {
        async function loadSavedSites() {
            try{
                const storedValue = await AsyncStorage.getItem(storageKey);
                setSavedSites(storedValue ? JSON.parse(storedValue) :[]);
            } catch (error) {
                console.error('Error loading saved sites:', error);
            } finally {
                setIsLoaded(true);
            }
        }

        loadSavedSites();
    }, []);

    async function toggleSite(siteId) {
        const newSavedSites = savedSites.includes(siteId) ? savedSites.filter(id => id !== siteId) : [...savedSites, siteId];
        setSavedSites(newSavedSites);
        try {
            await AsyncStorage.setItem(storageKey, JSON.stringify(newSavedSites));
        } catch (error) {
            console.error('Error saving sites:', error);
        }
    }

    if (!isLoaded) {
        return null;
    }

    return (
        <View style={styles.container}>
        {siteList?.map(site => {
            const siteId = String(site.id_no);
            const isChecked = savedSites.includes(siteId);
            return (
                <Pressable key = {site.id_no} onPress={() => toggleSite(String(site.id_no))}>
                    <Text style={styles.siteText}>
                        {isChecked ? '☑' : '☐'} {site.name_en}
                    </Text>
                </Pressable>
            );
        })}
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
        backgroundColor: '#107c49',
        padding: 20,
        borderRadius: 25,
        boxShadow: '4px 4px rgba(0,0,0,0.1)',
        alignContent: 'center'
    },
    link: {
        marginVertical: 10,
        borderBottomWidth: 1
    },
    img:{
        marginVertical: 20,
        width: 600,
        height: 600
    },
    siteText: {
        fontSize: 16
    }
})