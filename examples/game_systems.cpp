// Four game mechanics in C++17
// This teaching example was written by the AI assistant for the portfolio.
// It is separate from Junjie Ma's original game code. Maps, characters and
// numbers below are illustrative. No SDL installation or assets are needed.
//
// g++ -std=c++17 -Wall -Wextra -pedantic game_systems.cpp -o games
// ./games
// ./games --raw
// MSVC developer prompt: cl /std:c++17 /EHsc /W4 game_systems.cpp
// game_systems.exe

#include <algorithm>
#include <array>
#include <cctype>
#include <cmath>
#include <cstddef>
#include <iomanip>
#include <iostream>
#include <map>
#include <sstream>
#include <stdexcept>
#include <string>
#include <utility>
#include <vector>

// Keep checks active even in a release build compiled with -DNDEBUG.
void check(bool ok, const char* message) {
    if (!ok) throw std::runtime_error(message);
}

// Sweeping Time. One update per frame, one speed in tiles per second.
struct Sprite {
    virtual ~Sprite() = default;
    virtual void update(double seconds) = 0;
};

struct Walker final : Sprite {
    double vx, vy;
    double x = 0, y = 0;

    Walker(double dx, double dy, double speed, bool normalize) {
        const double length = std::hypot(dx, dy);
        const double scale = normalize && length > 0 ? speed / length : speed;
        vx = dx * scale;
        vy = dy * scale;
    }

    void update(double seconds) override {
        x += vx * seconds;
        y += vy * seconds;
    }
};

double travel(double dx, double dy, int frames, bool normalize) {
    Walker robot(dx, dy, 7.0, normalize);
    Sprite& actor = robot;
    for (int i = 0; i < frames; ++i) actor.update(1.0 / frames);
    return std::hypot(robot.x, robot.y);
}

void movement(bool normalize) {
    const double straight = travel(1, 0, 60, normalize);
    const double diagonal = travel(1, 1, 60, normalize);
    check(std::abs(straight - 7) < 1e-9, "Unexpected speed");
    check(std::abs(diagonal - (normalize ? 7 : 7 * std::sqrt(2.0))) < 1e-9, "Diagonal");
    check(std::abs(travel(1, 1, 30, normalize) - diagonal) < 1e-9, "Frame dependence");
    check(travel(0, 0, 60, normalize) == 0, "Idle drift");
    std::cout << "Sweeping Time | " << (normalize ? "normalized" : "raw")
              << " | straight " << straight << ", diagonal " << diagonal << " tiles\n";
}

// ACS. Parse a rectangular ASCII room into a flat grid. '?' marks a clue.
class Room {
    int width = 0, height = 0;
    std::vector<char> cells;

public:
    explicit Room(std::istream& map) {
        for (std::string line; std::getline(map, line); ) {
            if (!line.empty() && line.back() == '\r') line.pop_back();
            if (height == 0) width = static_cast<int>(line.size());
            if (line.empty() || static_cast<int>(line.size()) != width)
                throw std::invalid_argument("Uneven map");
            cells.insert(cells.end(), line.begin(), line.end());
            ++height;
        }
        if (height == 0) throw std::invalid_argument("Empty map");
    }

    char at(int x, int y) const {
        if (x < 0 || x >= width || y < 0 || y >= height) return '#';
        return cells.at(y * width + x);
    }

    int visible(int x, int y) const {
        int count = 0;
        for (int dy = -2; dy <= 2; ++dy)
            for (int dx = -2; dx <= 2; ++dx)
                if (at(x + dx, y + dy) == '?') ++count;
        return count;
    }
};

void exploration() {
    std::istringstream map("########\n#..?...#\n#.....A#\n#....?.#\n########");
    const Room room(map);
    using Door = std::pair<int, char>;  // Room number and door identifier
    const std::map<Door, Door> exits{{{1, 'A'}, {2, 'B'}}, {{2, 'B'}, {1, 'A'}}};
    const Door next = exits.at({1, room.at(6, 2)});
    check(room.at(-1, 0) == '#' && room.at(9, 0) == '#', "Map bounds");
    check(room.visible(1, 2) == 1 && room.visible(3, 2) == 2, "Scan range");
    check(next == Door{2, 'B'} && exits.at(next) == Door{1, 'A'}, "Door link");
    std::cout << "ACS | 5x5 scan " << room.visible(1, 2) << " -> " << room.visible(3, 2)
              << " clues | room " << next.first << ", entry " << next.second << '\n';
}

// Text Adventure. Tokenize first so a malformed command costs no turn.
std::vector<std::string> parse(std::string line) {
    for (char& c : line)
        c = static_cast<char>(std::tolower(static_cast<unsigned char>(c)));
    std::istringstream input(line);
    std::vector<std::string> words;
    for (std::string word; input >> word; ) words.push_back(word);
    return words;
}

bool observe(const std::string& line, int& turns) {
    const auto words = parse(line);
    if (turns <= 0 || words.empty() || words.front() != "look") return false;
    if (words.size() > 2 || (words.size() == 2 && words[1] != "map")) return false;
    --turns;
    return true;
}

void commands() {
    int turns = 20;
    check(!observe("", turns) && !observe("look map again", turns), "Unexpected command");
    check(observe("  LOOK   Map ", turns) && turns == 19, "Command parser");
    std::cout << "Text Adventure | LOOK Map -> look map | " << turns << " turns left\n";
    while (turns > 0) check(observe("look", turns), "Optional argument");
    check(!observe("look", turns) && turns == 0, "Turn limit");
}

// Text Battle. A friendly support round illustrates speed order and mana.
struct Character {
    std::string name;
    int speed, mana, health;
    std::array<int, 2> costs;
};

bool heal(Character& actor, Character& ally, std::size_t slot) {
    if (slot >= actor.costs.size() || actor.mana < actor.costs[slot]) return false;
    actor.mana -= actor.costs[slot];
    ally.health = std::min(100, ally.health + 10);
    return true;
}

void turn_order() {
    Character sky{"Sky", 4, 2, 96, {3, 5}};
    Character sun{"Sun", 8, 5, 83, {3, 5}};
    std::array<Character*, 2> order{&sky, &sun};
    std::stable_sort(order.begin(), order.end(), [](const Character* a, const Character* b) {
        return a->speed > b->speed;  // Ties preserve starting order.
    });
    Character& first = *order[0];
    Character& second = *order[1];
    check(first.name == "Sun", "Speed order");
    check(!heal(first, second, 2) && first.mana == 5, "Skill slot");
    check(heal(first, second, 1) && sun.mana == 0 && sky.health == 100, "Capped heal");
    check(!heal(second, first, 0) && sky.mana == 2 && sun.health == 83, "Mana check");
    std::cout << "Text Battle | " << first.name << " heals " << second.name
              << " to " << sky.health << " | " << second.name << " lacks mana\n";
}

int main(int argc, char** argv) {
    if (argc > 2 || (argc == 2 && std::string(argv[1]) != "--raw")) {
        std::cerr << "Usage: games [--raw]\n";
        return 2;
    }
    try {
        std::cout << std::fixed << std::setprecision(2);
        movement(argc == 1);
        exploration();
        commands();
        turn_order();
        std::cout << "All four checks passed.\n";
    } catch (const std::exception& error) {
        std::cerr << "Check failed: " << error.what() << '\n';
        return 1;
    }
}
