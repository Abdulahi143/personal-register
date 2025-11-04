using System.Text.Json.Serialization;
using PersonalRegister.Domain;
using PersonalRegister.Persistence;
using PersonalRegister.Services;

var builder = WebApplication.CreateBuilder(args);

// Lägg till controllers och gör enumar till strängar ("DAY"/"NIGHT" istället för 0/1)
builder.Services.AddControllers()
    .AddJsonOptions(o =>
        o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));

// Data-dir för persistens
var dataDir = Path.Combine(builder.Environment.ContentRootPath, "data");
Directory.CreateDirectory(dataDir);

// --------------------------------------------------------------------------
// REPOSITORY OCH PERSISTENS
// --------------------------------------------------------------------------
builder.Services.AddSingleton<IWorkerRepository, InMemoryWorkerRepository>();
builder.Services.AddSingleton<ISnapshotStore<Worker>>(
    _ => new SnapshotStore<Worker>(Path.Combine(dataDir, "snapshot.ndjson"))
);

// --------------------------------------------------------------------------
// PERSISTENS FIX: ÅTERAKTIVERA SNAPSHOT SERVICE FÖR ATT SPARA DATA
// --------------------------------------------------------------------------
// (Återinför även SimulationSettings och relaterade tjänster för ett komplett system)
builder.Services.AddSingleton(new SimulationSettings(
    
    /*För redovisningsskull har vi förkortat tiden till 1 min*/
    reaperInterval: TimeSpan.FromMinutes(1), 
    birthInterval: TimeSpan.FromMinutes(1), 
    workerLifespanDays: 1.0 / 1440.0 
    
    /* Livslängd 14 dagar, städintervall 14 dagar, ny föds varje 7:e dag. * /
/*reaperInterval: TimeSpan.FromDays(14), 
birthInterval: TimeSpan.FromDays(7), 
    workerLifespanDays: 14.0 */ //  (standard 14 dagar)
));

builder.Services.AddHostedService<ReaperService>();
builder.Services.AddHostedService<BirthService>();
// DENNA RAD FIXAR PERSISTENS-PROBLEMET:
builder.Services.AddHostedService<SnapshotService>(); 


// CORS (React i dev)
builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
{
    p.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod();
}));

var app = builder.Build();

// --- LÄS SNAPSHOT VID UPPSTART och sätt LastLoadedAt (Behålles för persistens) ---
{
    var repo = app.Services.GetRequiredService<IWorkerRepository>();
    var snap = app.Services.GetRequiredService<ISnapshotStore<Worker>>();
    var now = DateTimeOffset.UtcNow;

    foreach (var w in snap.Read())
        repo.Upsert(w with { LastLoadedAt = now }, now);
}

app.UseCors();
app.UseHttpsRedirection();
app.MapControllers();

app.Run();
