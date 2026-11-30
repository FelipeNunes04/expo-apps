# Room creates database implementations reflectively (WorkManager's WorkDatabase_Impl, used by
# Glance). R8 in release builds otherwise strips the no-arg constructor.
-keep class * extends androidx.room.RoomDatabase { <init>(); }
-keep class androidx.work.impl.** { *; }
