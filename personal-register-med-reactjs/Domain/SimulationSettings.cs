using System;
using System;

namespace PersonalRegister.Services;

/// <summary>
/// Konfigurationsinställningar för bakgrundstjänster (Birth och Reaper).
/// Ändrad till en 'class' för att tillåta uppdatering av Singleton-instansen under körning.
/// </summary>
public class SimulationSettings
{
    //Asmar: Publica set gör att AdminController kan uppdatera dessa fält under körning
    public TimeSpan ReaperInterval { get; set; }
    public TimeSpan BirthInterval { get; set; }
    public double WorkerLifespanDays { get; set; }

    public SimulationSettings(TimeSpan reaperInterval, TimeSpan birthInterval, double workerLifespanDays)
    {
        ReaperInterval = reaperInterval;
        BirthInterval = birthInterval;
        WorkerLifespanDays = workerLifespanDays;
    }
}
