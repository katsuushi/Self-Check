import { PrimaryStat } from "@/types";
import { Text, View } from "react-native";

type Stat = {
    stat: PrimaryStat | false
    value: number | false
}

export default function HBStat(prop: Stat) {

    if (prop.value === false) return;
    const valLen = String(prop.value).length;


    return (

        <View className={`${valLen > 4 ? "ml-3" : "ml-1"} min-w-11 items-center justify-center`}>

            <Text className={`${valLen > 4 ? "text-md" : "text-xl"} font-semibold text-white truncate text-center`}>
                {prop.value}
            </Text>

            <Text className={`${valLen > 4 ? "top-[15px]" : "top-[18px]"} text-[6px] absolute mt-[2px] text-white/60 font-bold uppercase`}>
                {prop.stat}
            </Text>

        </View>


    )

}
